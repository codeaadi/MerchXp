import express from "express";
import Order from "../models/Order.js";
import { verifyToken, verifyRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// -----------------------
// Admin: update order shipment info
// -----------------------
router.put("/:id/ship", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const { deliveryDate, trackingNumber } = req.body;

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ msg: "Order not found" });

    order.status = "shipped";
    order.deliveryDate = deliveryDate;
    order.trackingNumber = trackingNumber;

    await order.save();
    res.json({ msg: "Order marked as shipped", order });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Admin: mark order as delivered
// -----------------------
router.put("/:id/deliver", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ msg: "Order not found" });

    order.status = "delivered";
    order.deliveredAt = new Date();

    await order.save();
    res.json({ msg: "Order marked as delivered", order });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Admin: get all shipped/pending/delivered orders
// -----------------------
router.get("/", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .populate("products.product", "name price")
      .sort({ deliveryDate: 1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;