const Complaint = require("../models/Complaint");
const Feedback = require("../models/Feedback");
const { ROLES } = require("../utils/constants");
const catchAsync = require("../utils/catchAsync");

const createFeedback = catchAsync(async (req, res) => {
  const { complaintId, rating, comment, completionStatus } = req.body;

  if (!complaintId || typeof rating === "undefined") {
    return res.status(400).json({ message: "Complaint ID and rating are required" });
  }

  const numericRating = Number(rating);
  if (Number.isNaN(numericRating)) {
    return res.status(400).json({ message: "Rating must be a number" });
  }

  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    return res.status(404).json({ message: "Complaint not found" });
  }

  const isOwner = complaint.userId.equals(req.user._id);
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ message: "Only the complaint owner or admin can submit feedback" });
  }

  const feedbackPayload = {
    complaintId,
    userId: req.user._id,
    rating: numericRating,
    comment,
  };

  if (typeof completionStatus !== "undefined") {
    feedbackPayload.completionStatus = completionStatus;
  }

  if (req.file) {
    feedbackPayload.image = `/uploads/${req.file.filename}`;
  }

  const feedback = await Feedback.findOneAndUpdate(
    { complaintId },
    { $set: feedbackPayload },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.status(201).json({ success: true, feedback });
});

const getFeedbackByComplaint = catchAsync(async (req, res) => {
  const { complaintId } = req.params;
  const complaint = await Complaint.findById(complaintId);

  if (!complaint) {
    return res.status(404).json({ message: "Complaint not found" });
  }

  const isOwner = complaint.userId.equals(req.user._id);
  const isAssignedAuthority = complaint.assignedAuthority && complaint.assignedAuthority.equals(req.user._id);
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isOwner && !isAssignedAuthority && !isAdmin) {
    return res.status(403).json({ message: "Access denied" });
  }

  const feedback = await Feedback.findOne({ complaintId });
  if (!feedback) {
    return res.status(404).json({ message: "Feedback not found" });
  }

  res.json({ success: true, feedback });
});

module.exports = { createFeedback, getFeedbackByComplaint };
