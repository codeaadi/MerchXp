import express from "express";
import { verifyToken, verifyAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/user-profile", verifyToken, (req, res) => {
  res.json({ msg: "Hello user", user: req.user });
});

router.get("/admin-dashboard", verifyToken, verifyAdmin, (req, res) => {
  res.json({ msg: "Hello Admin" });
});

export default router;