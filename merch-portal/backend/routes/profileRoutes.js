import express from "express";
import User from "../models/User.js";
import Order from "../models/Order.js";
import bcrypt from "bcryptjs";
import { verifyToken, verifyRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// -----------------------
// Get logged-in user profile
// -----------------------
router.get("/", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Update logged-in user profile
// -----------------------
router.put("/", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const { name, email, password, address } = req.body;
    const updateFields = { name, email, address };

    if (password) {
      const salt = await bcrypt.genSalt(10);
      updateFields.password = await bcrypt.hash(password, salt);
    }

    const updatedUser = await User.findByIdAndUpdate(req.user.id, updateFields, {
      new: true,
    }).select("-password");

    res.json({ msg: "Profile updated successfully", user: updatedUser });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Get logged-in user's orders
// -----------------------
router.get("/orders", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user.id })
      .populate("products.product", "name price")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;