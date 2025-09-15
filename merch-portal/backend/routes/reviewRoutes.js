import express from "express";
import Review from "../models/Review.js";
import { verifyToken, verifyRole } from "../middleware/authMiddleware.js";

const router = express.Router();

// -----------------------
// Add a review (User)
// -----------------------
router.post("/", verifyToken, verifyRole("user"), async (req, res) => {
  try {
    const { product, rating, comment, isPublic } = req.body;

    const review = new Review({
      user: req.user.id,
      product,
      rating,
      comment,
      isPublic: isPublic ?? true, // default to true
    });

    await review.save();
    res.status(201).json({ msg: "Review added", review });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Get all public reviews for a product (Public)
// -----------------------
router.get("/product/:productId", async (req, res) => {
  try {
    const reviews = await Review.find({ 
      product: req.params.productId,
      isPublic: true
    }).populate("user", "name");
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Admin: get all reviews (public + private)
// -----------------------
router.get("/", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const reviews = await Review.find()
      .populate("user", "name")
      .populate("product", "name");
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Admin: delete a review
// -----------------------
router.delete("/:id", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ msg: "Review not found" });
    res.json({ msg: "Review deleted" });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;