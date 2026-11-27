import mongoose from "mongoose";

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: "" },
  category: { type: String, required: true },
  type: { type: String, enum: ["Buy", "Rent", "Donate"], required: true },
  price: { type: Number, default: 0, min: 0 },
  size: { type: String, default: "Not specified" },
  condition: { type: String, default: "Good" },
  imageUrl: { type: String, default: "" },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" }
}, { timestamps: true });

export default mongoose.model("Item", itemSchema);
