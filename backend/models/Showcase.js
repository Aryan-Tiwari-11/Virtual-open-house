import mongoose from "mongoose";

const ShowcaseSchema = new mongoose.Schema({
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: "Property", required: true },
  agentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  title: String,
  description: String,
  scheduledTime: { type: Date, required: true },
  endTime: Date,
  isLive: { type: Boolean, default: false },
  roomId: String,
  questions: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    userName: String,
    question: String,
    timestamp: { type: Date, default: Date.now },
    answered: { type: Boolean, default: false }
  }],
  interestedBuyers: [{
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    buyerName: String,
    buyerEmail: String,
    buyerPhone: String,
    timestamp: { type: Date, default: Date.now }
  }],
  viewerCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Showcase", ShowcaseSchema);
