const Complaint = require("../models/Complaint");
const User = require("../models/User");
const { COMPLAINT_STATUS, ROLES } = require("../utils/constants");
const catchAsync = require("../utils/catchAsync");
const { analyzeComplaint } = require("../services/aiService");

const buildImagePath = (file) => (file ? `/uploads/${file.filename}` : undefined);

const createComplaint = catchAsync(async (req, res) => {
  const { title, description, category } = req.body;

  if (!title || !description) {
    return res.status(400).json({ message: "Title and description are required" });
  }

  const aiInsights = await analyzeComplaint(`${title} ${description}`);
  const complaint = await Complaint.create({
    title,
    description,
    image: buildImagePath(req.file),
    category: category || aiInsights.category,
    status: COMPLAINT_STATUS.RAISED,
    userId: req.user._id,
    assignedAuthority: null,
    urgency: aiInsights.urgency,
    sentiment: aiInsights.sentiment,
    confidenceScore: aiInsights.confidenceScore,
    SLA_risk: aiInsights.SLA_risk,
  });

  const populated = await Complaint.findById(complaint._id).populate("assignedAuthority", "name email");
  res.status(201).json({ success: true, complaint: populated, aiInsights });
});

const getMyComplaints = catchAsync(async (req, res) => {
  const complaints = await Complaint.find({ userId: req.user._id })
    .sort({ createdAt: -1 })
    .populate("assignedAuthority", "name email role");

  res.json({ success: true, complaints });
});

const getComplaintById = catchAsync(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate("userId", "name email role")
    .populate("assignedAuthority", "name email role");

  if (!complaint) {
    return res.status(404).json({ message: "Complaint not found" });
  }

  const isOwner = complaint.userId._id.equals(req.user._id);
  const isAssignedAuthority = complaint.assignedAuthority && complaint.assignedAuthority._id.equals(req.user._id);
  const isAdmin = req.user.role === ROLES.ADMIN;

  if (!isOwner && !isAssignedAuthority && !isAdmin) {
    return res.status(403).json({ message: "Access denied" });
  }

  res.json({ success: true, complaint });
});

const updateComplaintStatus = catchAsync(async (req, res) => {
  const { status, assignedAuthorityId } = req.body;
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    return res.status(404).json({ message: "Complaint not found" });
  }

  if (status && !Object.values(COMPLAINT_STATUS).includes(status)) {
    return res.status(400).json({ message: "Invalid status value" });
  }

  if (status) {
    complaint.status = status;
  }

  if (assignedAuthorityId) {
    const authority = await User.findById(assignedAuthorityId);
    if (!authority || authority.role !== ROLES.AUTHORITY) {
      return res.status(400).json({ message: "Assigned user must be an authority" });
    }

    complaint.assignedAuthority = authority._id;
  }

  await complaint.save();
  const updatedComplaint = await Complaint.findById(complaint._id)
    .populate("userId", "name email role")
    .populate("assignedAuthority", "name email role");

  res.json({ success: true, complaint: updatedComplaint });
});

module.exports = {
  createComplaint,
  getMyComplaints,
  getComplaintById,
  updateComplaintStatus,
};
