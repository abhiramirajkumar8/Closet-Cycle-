import express from "express";
import Item from "../models/Item.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const { search, category, type, mine } = req.query;
    const filter = {};
    if (mine === "true") {
      // The private "mine" listing is handled by /mine below.
      return res.status(400).json({ message: "Use /mine for your listings." });
    }
    // Backward compatibility: show existing listings created before moderation was added.\n    filter.$or = [{ status: "approved" }, { status: { $exists: false } }];
    if (category && category !== "All") filter.category = category;
    if (type && type !== "All") filter.type = type;
    if (search) filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { category: { $regex: search, $options: "i" } }
    ];
    const items = await Item.find(filter).populate("owner", "name").sort({ createdAt: -1 });
    res.json(items);
  } catch {
    res.status(500).json({ message: "Could not load marketplace." });
  }
});

router.get("/mine", protect, async (req, res) => {
  const items = await Item.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json(items);
});

router.post("/", protect, async (req, res) => {
  try {
    const { title, description, category, type, price, size, condition, imageUrl } = req.body;
    if (!title?.trim() || !category || !type) return res.status(400).json({ message: "Title, category and listing type are required." });
    const item = await Item.create({
      title: title.trim(), description, category, type,
      price: type === "Donate" ? 0 : Number(price || 0),
      size, condition, imageUrl, owner: req.user._id, status: "pending"
    });
    res.status(201).json(item);
  } catch {
    res.status(400).json({ message: "Invalid listing details." });
  }
});

router.put("/:id", protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Listing not found." });
    if (String(item.owner) !== String(req.user._id) && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only edit your own listings." });
    }
    const allowed = ["title", "description", "category", "type", "price", "size", "condition", "imageUrl"];
    allowed.forEach((key) => { if (req.body[key] !== undefined) item[key] = req.body[key]; });
    if (req.user.role !== "admin") item.status = "pending";
    await item.save();
    res.json(item);
  } catch {
    res.status(400).json({ message: "Could not update listing." });
  }
});

router.delete("/:id", protect, async (req, res) => {
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ message: "Listing not found." });
  if (String(item.owner) !== String(req.user._id) && req.user.role !== "admin") {
    return res.status(403).json({ message: "You can only delete your own listings." });
  }
  await item.deleteOne();
  res.json({ message: "Listing deleted." });
});

export default router;
