const express = require("express");
const router = express.Router();
const Feedback = require("../models/Feedback");
const Complaint = require("../models/Complaint");
const Notification = require("../models/Notification");

router.post("/", async (req, res) => {
  try {
    const { complaintId, userId, rating, comment, completionPercentage, completionStatus, image } = req.body;

    if (!complaintId || !userId || !rating) {
      return res.status(400).json({ message: "complaintId, userId, and rating are required" });
    }

    const complaint = await Complaint.findById(complaintId).populate("assignedAuthorityId", "name");
    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    const feedback = await Feedback.findOneAndUpdate(
      { complaintId },
      {
        complaintId,
        userId,
        rating,
        comment: comment || "",
        completionPercentage: completionPercentage || 0,
        completionStatus: completionStatus || "completed",
        image: image || "",
      },
      { upsert: true, new: true, runValidators: true }
    );

    complaint.timeline.push({
      action: "Citizen feedback submitted",
      actor: "Citizen",
      note: comment || `Rating: ${rating}/5`,
    });
    await complaint.save();

    if (complaint.assignedAuthorityId) {
      await Notification.create({
        userId: complaint.assignedAuthorityId._id,
        role: "authority",
        title: "New citizen feedback",
        message: `Feedback received for "${complaint.title}"`,
        type: "feedback",
        redirectUrl: "/authority/feedback",
        meta: `${rating}/5 rating`,
      });
    }

    await Notification.create({
      role: "admin",
      title: "Complaint feedback submitted",
      message: `Citizen feedback received for "${complaint.title}"`,
      type: "feedback",
      redirectUrl: "/admin/performance",
      meta: `${rating}/5 rating`,
    });

    res.status(201).json({ success: true, feedback });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error submitting feedback" });
  }
});

router.get("/:complaintId", async (req, res) => {
  try {
    const feedback = await Feedback.findOne({ complaintId: req.params.complaintId }).populate("userId", "name email");

    if (!feedback) {
      return res.status(404).json({ message: "Feedback not found" });
    }

    res.json({ success: true, feedback });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching feedback" });
  }
});

module.exports = router;
