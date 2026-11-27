
import express from "express";
import Request from "../models/Request.js";
import Item from "../models/Item.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Get requests
router.get("/", protect, async (req, res) => {
  try {
    // Admin can view every request
    const filter = req.user.role === "admin"
      ? {}
      : {
          $or: [
            { requester: req.user._id },
            { owner: req.user._id }
          ]
        };

    const requests = await Request.find(filter)
      .populate("item", "title imageUrl type price")
      .populate("requester", "name email")
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: "Could not load requests." });
  }
});

// Create a request
router.post("/", protect, async (req, res) => {
  try {
    const { itemId, action, message } = req.body;

    const item = await Item.findById(itemId);

    if (!item || item.status !== "approved") {
      return res.status(404).json({
        message: "This listing is not available."
      });
    }

    if (String(item.owner) === String(req.user._id)) {
      return res.status(400).json({
        message: "You cannot request your own listing."
      });
    }

    if (action !== item.type) {
      return res.status(400).json({
        message: `This listing is for ${item.type.toLowerCase()} only.`
      });
    }

    const existing = await Request.findOne({
      item: item._id,
      requester: req.user._id,
      status: "pending"
    });

    if (existing) {
      return res.status(409).json({
        message: "You already have a pending request for this listing."
      });
    }

    const request = await Request.create({
      item: item._id,
      requester: req.user._id,
      owner: item.owner,
      action,
      message
    });

    res.status(201).json(request);
  } catch (error) {
    res.status(400).json({
      message: "Could not send request."
    });
  }
});

// Accept or decline a request
router.patch("/:id", protect, async (req, res) => {
  try {
    const request = await Request.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        message: "Request not found."
      });
    }

    const isOwner =
      String(request.owner) === String(req.user._id);

    const isAdmin = req.user.role === "admin";

    // Only listing owner or admin can respond
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: "Only the listing owner or admin can respond."
      });
    }

    if (!["accepted", "declined"].includes(req.body.status)) {
      return res.status(400).json({
        message: "Invalid response."
      });
    }

    if (request.status !== "pending") {
      return res.status(400).json({
        message: "This request has already been processed."
      });
    }

    request.status = req.body.status;
    await request.save();

    res.json(request);
  } catch (error) {
    res.status(500).json({
      message: "Could not update request."
    });
  }
});

export default router;
