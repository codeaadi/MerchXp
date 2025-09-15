import express from "express";
import Product from "../models/Product.js";
import { verifyRole, verifyToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// -----------------------
// Add a new product (Admin or Department Head)
// -----------------------
router.post(
  "/",
  verifyToken,
  verifyRole("admin", "departmentHead"),
  async (req, res) => {
    try {
      let { name, description, price, category, stock, image } = req.body;

      if (!category) {
        return res.status(400).json({ msg: "Category is required" });
      }

      // Normalize category for consistency (lowercase)
      category = category.toLowerCase();

      const product = new Product({
        name,
        description,
        price,
        category,
        stock,
        image,
      });

      await product.save();
      res.status(201).json({ msg: "Product added successfully", product });
    } catch (err) {
      res.status(500).json({ msg: "Server error", error: err.message });
    }
  }
);

// -----------------------
// Get all products (Public, optional category filter & limit)
// -----------------------
router.get("/", async (req, res) => {
  try {
    const { category, limit } = req.query;
    let filter = {};

    if (category) {
      // Case-insensitive category filter
      filter.category = new RegExp(`^${category}$`, "i");
    }

    let query = Product.find(filter).sort({ createdAt: -1 }); // newest first

    if (limit) {
      query = query.limit(parseInt(limit));
    }

    const products = await query;
    res.json(products);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Get single product by ID (Public)
// -----------------------
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ msg: "Product not found" });
    res.json(product);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Update product (Admin or Department Head)
// -----------------------
router.put(
  "/:id",
  verifyToken,
  verifyRole("admin", "departmentHead"),
  async (req, res) => {
    try {
      if (req.body.category) {
        req.body.category = req.body.category.toLowerCase();
      }

      const product = await Product.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
      });
      if (!product) return res.status(404).json({ msg: "Product not found" });
      res.json({ msg: "Product updated successfully", product });
    } catch (err) {
      res.status(500).json({ msg: "Server error", error: err.message });
    }
  }
);

// -----------------------
// Delete product (Admin only)
// -----------------------
router.delete("/:id", verifyToken, verifyRole("admin"), async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ msg: "Product not found" });
    res.json({ msg: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Get all unique categories (Public)
// -----------------------
router.get("/categories/list", async (req, res) => {
  try {
    const categories = await Product.distinct("category");
    // Capitalize first letter for frontend display
    const formatted = categories.map(
      (cat) => cat.charAt(0).toUpperCase() + cat.slice(1)
    );
    res.json(formatted);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

// -----------------------
// Optional: Get products by category directly
// -----------------------
router.get("/category/:category", async (req, res) => {
  try {
    const cat = req.params.category.toLowerCase();
    const products = await Product.find({ category: new RegExp(`^${cat}$`, "i") });
    res.json(products);
  } catch (err) {
    res.status(500).json({ msg: "Server error", error: err.message });
  }
});

export default router;




