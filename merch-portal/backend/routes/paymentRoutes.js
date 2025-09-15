import express from "express";
import Razorpay from "razorpay";
import crypto from "crypto";
import Order from "../models/Order.js";
import { verifyToken, verifyRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// -----------------------
// Create Razorpay order (Single or Multiple Orders)
// -----------------------
router.post("/create-order", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const { orderIds } = req.body;

    if (!orderIds || orderIds.length === 0) {
      return res.status(400).json({ msg: "No orders provided" });
    }

    // Fetch all orders
    const orders = await Order.find({ _id: { $in: orderIds }, user: req.user.id });

    if (orders.length !== orderIds.length) {
      return res.status(404).json({ msg: "Some orders not found" });
    }

    // Calculate combined total
    const totalAmount = orders.reduce((sum, o) => sum + o.totalPrice, 0);

    // Init Razorpay instance
    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    // Create Razorpay order
    const options = {
      amount: totalAmount * 100, // convert to paise
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    };

    const razorpayOrder = await instance.orders.create(options);

    res.json({
      success: true,
      order_id: razorpayOrder.id,
      amount: options.amount,
      currency: options.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Error creating Razorpay order:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Verify Razorpay payment (Single or Multiple Orders)
// -----------------------
router.post("/verify-payment", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const { razorpay_payment_id, razorpay_order_id, razorpay_signature, orderIds } = req.body;

    if (!orderIds || orderIds.length === 0) {
      return res.status(400).json({ msg: "No orders provided" });
    }

    // Verify signature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ msg: "Payment verification failed" });
    }

    // Update all orders to "paid"
    const updatedOrders = await Order.updateMany(
      { _id: { $in: orderIds }, user: req.user.id },
      { $set: { status: "paid" } }
    );

    res.json({ msg: "Payment verified successfully", updatedOrders });
  } catch (err) {
    console.error("Error verifying payment:", err);
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;


