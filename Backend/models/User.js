const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["citizen", "authority", "admin"],
      default: "citizen",
    },
    status: {
      type: String,
      enum: ["active", "pending", "rejected"],
      default: "active",
    },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    organization: { type: String, default: "" },
    avatar: { type: String, default: "" },
    department: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
