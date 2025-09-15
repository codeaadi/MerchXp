import express from "express";
import crypto from "crypto";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { verifyToken, verifyRole } from "../middleware/authMiddleware.js";
import { notify } from "../utils/notify.js";

const router = express.Router();

// -----------------------
// Place a bulk or normal order (User)
// -----------------------
router.post("/", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const { products } = req.body;

    if (!products || products.length === 0) {
      return res.status(400).json({ msg: "No products in the order" });
    }

    // Calculate total price
    let totalPrice = 0;
    for (let item of products) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ msg: "Product not found" });
      totalPrice += product.price * item.quantity;
    }

    // Detect bulk order (any product with quantity >= 10)
    const isBulk = products.some((p) => p.quantity >= 10);

    const order = new Order({
      user: req.user.id,
      products,
      totalPrice,
      status: "pending",
      isPaid: false,
      bulk: isBulk,
    });

    await order.save();

    // Send order placed notification
    notify({
      userId: req.user.id,
      type: "orderPlaced",
      data: { orderId: order._id, totalPrice: order.totalPrice, bulk: order.bulk },
    });

    res.status(201).json({ msg: "Order placed successfully", order });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Verify Razorpay Payment
// -----------------------
router.post("/verify-payment", verifyToken, async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      orderId,
    } = req.body;

    // Step 1: Verify Razorpay signature
    const sign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (sign !== razorpay_signature) {
      return res.status(400).json({ success: false, msg: "Invalid signature" });
    }

    // Step 2: Update order as paid
    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        isPaid: true,
        status: "paid",
        paidAt: new Date(),
        paymentInfo: {
          id: razorpay_payment_id,
          method: "Razorpay",
        },
      },
      { new: true }
    )
      .populate("user", "name email")
      .populate("products.product", "name price");

    if (!order) return res.status(404).json({ msg: "Order not found" });

    // Send payment success notification
    notify({
      userId: order.user._id,
      type: "paymentSuccess",
      data: { orderId: order._id, amount: order.totalPrice, bulk: order.bulk },
    });

    res.json({ success: true, msg: "Payment verified successfully", order });
  } catch (err) {
    res.status(500).json({ success: false, msg: "Server error", error: err.message });
  }
});

// -----------------------
// Get logged-in user's orders (User)
// -----------------------
router.get("/my", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("products.product", "name price")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Get all orders (Admin only)
// -----------------------
router.get("/", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product", "name price")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Update order status (Admin only) + notifications
// -----------------------
router.put("/:id/status", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("user", "name email")
      .populate("products.product", "name price");

    if (!order) return res.status(404).json({ msg: "Order not found" });

    // Send notification based on status
    if (status === "shipped") {
      notify({
        userId: order.user._id,
        type: "orderShipped",
        data: {
          orderId: order._id,
          deliveryDate: order.deliveryDate,
          trackingNumber: order.trackingNumber,
          bulk: order.bulk,
        },
      });
    } else if (status === "delivered") {
      notify({
        userId: order.user._id,
        type: "orderDelivered",
        data: { orderId: order._id, bulk: order.bulk },
      });
    }

    res.json({ msg: "Order status updated", order });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;


