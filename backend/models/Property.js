import mongoose from "mongoose";

const PropertySchema = new mongoose.Schema({
  title: String,
  description: String,
  price: Number,
  location: String,
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  images: [String],
  features: [String],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Property", PropertySchema);
