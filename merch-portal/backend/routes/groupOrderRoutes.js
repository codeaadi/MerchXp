import express from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { verifyToken, verifyRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// -----------------------
// Place a group order (User)
// -----------------------
router.post("/", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const { group, products } = req.body;

    if (!products || products.length === 0) {
      return res.status(400).json({ msg: "No products in the order" });
    }

    let totalPrice = 0;
    for (let item of products) {
      const product = await Product.findById(item.product);
      if (!product) return res.status(404).json({ msg: "Product not found" });
      totalPrice += product.price * item.quantity;
      item.addedBy = req.user.id; // Track who added this product
    }

    const order = new Order({
      user: req.user.id,
      group,
      products,
      totalPrice,
    });

    await order.save();
    res.status(201).json({ msg: "Group order placed successfully", order });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Get all group orders for a department (Admin or Department Head)
// -----------------------
router.get("/:groupName", verifyToken, verifyRole("admin", "departmentHead"), async (req, res) => {
  try {
    const orders = await Order.find({ group: req.params.groupName })
      .populate("products.product", "name price")
      .populate("products.addedBy", "name email")
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;
