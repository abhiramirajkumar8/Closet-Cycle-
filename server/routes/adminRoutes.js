import express from "express";
import User from "../models/User.js";
import Item from "../models/Item.js";
import Request from "../models/Request.js";
import { protect, adminOnly } from "../middleware/auth.js";

const router = express.Router();
router.use(protect, adminOnly);

router.get("/summary", async (_req, res) => {
  const [users, items, pending, requests] = await Promise.all([
    User.countDocuments(), Item.countDocuments(), Item.countDocuments({ status: "pending" }), Request.countDocuments()
  ]);
  res.json({ users, items, pending, requests });
});

router.get("/users", async (_req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});

router.get("/items", async (_req, res) => {
  const items = await Item.find().populate("owner", "name email").sort({ createdAt: -1 });
  res.json(items);
});

router.patch("/items/:id/status", async (req, res) => {
  if (!["approved", "rejected", "pending"].includes(req.body.status)) return res.status(400).json({ message: "Invalid status." });
  const item = await Item.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
  if (!item) return res.status(404).json({ message: "Listing not found." });
  res.json(item);
});

router.delete("/items/:id", async (req, res) => {
  const item = await Item.findByIdAndDelete(req.params.id);
  if (!item) return res.status(404).json({ message: "Listing not found." });
  await Request.deleteMany({ item: item._id });
  res.json({ message: "Listing and related requests deleted." });
});

router.patch("/users/:id/role", async (req, res) => {
  if (!["user", "admin"].includes(req.body.role)) return res.status(400).json({ message: "Invalid role." });
  if (String(req.params.id) === String(req.user._id)) return res.status(400).json({ message: "You cannot change your own role." });
  const user = await User.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true }).select("-password");
  if (!user) return res.status(404).json({ message: "User not found." });
  res.json(user);
});

export default router;
