const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");
const Feedback = require("../models/Feedback");
const Notification = require("../models/Notification");
const User = require("../models/User");
const { DEPARTMENT_CATEGORY_MAP } = require("../utils/constants");

const toIdString = (value) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (typeof value === "object" && value._id) return value._id.toString();
  return value.toString();
};

const serializeComplaint = async (complaintDoc) => {
  const complaint = await Complaint.findById(complaintDoc._id).lean();
  if (!complaint) {
    return null;
  }

  const citizenId = toIdString(complaint.userId);
  const authorityId = toIdString(complaint.assignedAuthorityId);
  const feedback = await Feedback.findOne({ complaintId: complaint._id }).lean();
  const feedbackUserId = toIdString(feedback?.userId);

  const [citizen, authority, feedbackUser] = await Promise.all([
    citizenId ? User.findById(citizenId).select("name email role").lean() : null,
    authorityId ? User.findById(authorityId).select("name email role department").lean() : null,
    feedbackUserId ? User.findById(feedbackUserId).select("name email").lean() : null,
  ]);

  return {
    _id: complaint._id,
    id: complaint._id.toString(),
    title: complaint.title,
    description: complaint.description,
    category: complaint.category,
    location: complaint.location,
    image: complaint.image || "",
    status: complaint.status,
    priority: complaint.priority,
    createdAt: complaint.createdAt,
    updatedAt: complaint.updatedAt,
    userId: citizenId,
    citizenName: citizen?.name || "User not found",
    assignedAuthorityId: authorityId,
    assignedTo: authority?.name || (authorityId ? "User not found" : ""),
    assignedDept: complaint.assignedDepartment || authority?.department || "",
    aiClassification: complaint.aiClassification || complaint.category,
    aiUrgencyScore: complaint.aiUrgencyScore || 0,
    aiSentiment: complaint.aiSentiment || "Neutral",
    proofImage: complaint.proofImage || "",
    timeline: complaint.timeline || [],
    feedback: feedback
      ? {
          _id: feedback._id,
          rating: feedback.rating,
          comment: feedback.comment,
          completionPercentage: feedback.completionPercentage,
          completionStatus: feedback.completionStatus,
          image: feedback.image || "",
          createdAt: feedback.createdAt,
          userName: feedbackUser?.name || (feedbackUserId ? "User not found" : ""),
        }
      : null,
  };
};

const createNotification = (payload) => Notification.create(payload);

const mapPriority = (category = "", description = "") => {
  const text = `${category} ${description}`.toLowerCase();
  if (text.includes("water") || text.includes("accident") || text.includes("hazard")) return "critical";
  if (text.includes("electric") || text.includes("garbage") || text.includes("road")) return "high";
  if (text.includes("noise") || text.includes("street")) return "medium";
  return "low";
};

router.post("/create", async (req, res) => {
  try {
    const { title, description, category, location, image, userId } = req.body;
    if (!title || !description || !category || !location || !userId) {
      return res.status(400).json({ message: "title, description, category, location, and userId are required" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const complaint = await Complaint.create({
      title,
      description,
      category,
      location,
      image: image || "",
      userId,
      status: "submitted",
      assignedDepartment: DEPARTMENT_CATEGORY_MAP?.[category] || "",
      aiClassification: category,
      aiUrgencyScore: category === "Water Supply" ? 9 : category === "Roads & Infrastructure" ? 8 : 6,
      aiSentiment: "Concerned",
      priority: mapPriority(category, description),
      timeline: [
        {
          action: "Complaint Submitted",
          actor: user.name,
          note: "Complaint created by citizen",
        },
      ],
    });

    await createNotification({
      role: "admin",
      title: "New complaint submitted",
      message: `${user.name} submitted "${title}"`,
      type: "complaint",
      redirectUrl: "/admin",
      meta: category,
    });

    const serialized = await serializeComplaint(complaint);
    res.status(201).json({ success: true, complaint: serialized });
  } catch (err) {
    console.log("ERROR:", err);
    res.status(500).json({ message: "Error creating complaint" });
  }
});

router.get("/", async (req, res) => {
  try {
    const { role, userId, status, category, dateFrom, dateTo } = req.query;
    const query = {};

    if (status) query.status = status;
    if (category) query.category = category;
    if (dateFrom || dateTo) {
      query.createdAt = {};
      if (dateFrom) query.createdAt.$gte = new Date(dateFrom);
      if (dateTo) query.createdAt.$lte = new Date(dateTo);
    }

    if (role === "citizen" && userId) {
      query.userId = userId;
    }
    if (role === "authority" && userId) {
      query.assignedAuthorityId = userId;
    }

    const complaints = await Complaint.find(query).sort({ createdAt: -1 });
    const serialized = await Promise.all(complaints.map((item) => serializeComplaint(item)));
    res.json({ success: true, complaints: serialized.filter(Boolean) });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching complaints" });
  }
});

router.get("/my/:userId", async (req, res) => {
  try {
    const complaints = await Complaint.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    const serialized = await Promise.all(complaints.map((item) => serializeComplaint(item)));
    res.json({ success: true, complaints: serialized.filter(Boolean) });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching complaints" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const serialized = await serializeComplaint(complaint);
    res.json({ success: true, complaint: serialized });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching complaint" });
  }
});

router.put("/status/:id", async (req, res) => {
  try {
    const { status, assignedAuthorityId, proofImage, note, actorName } = req.body;
    const complaint = await Complaint.findById(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    if (status) {
      complaint.status = status;
    }

    if (assignedAuthorityId) {
      const authority = await User.findById(assignedAuthorityId);
      if (authority) {
        complaint.assignedAuthorityId = authority._id;
        complaint.assignedDepartment = authority.department || complaint.assignedDepartment;
      }
    }

    if (proofImage) {
      complaint.proofImage = proofImage;
    }

    complaint.timeline.push({
      action: status ? `Status changed to ${status.replace("_", " ")}` : "Complaint updated",
      actor: actorName || "System",
      note: note || "",
    });

    await complaint.save();

    await createNotification({
      userId: complaint.userId,
      role: "citizen",
      title: "Complaint status updated",
      message: `${complaint.title} is now ${complaint.status.replace("_", " ")}`,
      type: "complaint",
      redirectUrl: `/citizen/complaints/${complaint._id}`,
      meta: complaint.status.replace("_", " "),
    });

    await createNotification({
      role: "admin",
      title: "Complaint updated",
      message: `${complaint.title} moved to ${complaint.status.replace("_", " ")}`,
      type: "complaint",
      redirectUrl: "/admin/analytics",
      meta: complaint.assignedDepartment || complaint.category,
    });

    const updated = await serializeComplaint(complaint);
    res.json({ success: true, complaint: updated });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error updating status" });
  }
});

module.exports = router;
