const mongoose = require("mongoose");

const timelineSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actor: { type: String, required: true },
    note: { type: String, default: "" },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    image: { type: String, default: "" },
    status: {
      type: String,
      enum: ["submitted", "in_progress", "resolved"],
      default: "submitted",
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "medium",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedAuthorityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    assignedDepartment: { type: String, default: "" },
    proofImage: { type: String, default: "" },
    aiClassification: { type: String, default: "" },
    aiUrgencyScore: { type: Number, default: 0 },
    aiSentiment: { type: String, default: "Neutral" },
    timeline: { type: [timelineSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Complaint", complaintSchema);
