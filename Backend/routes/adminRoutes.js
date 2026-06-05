const express = require("express");
const router = express.Router();
const Complaint = require("../models/Complaint");
const Feedback = require("../models/Feedback");
const User = require("../models/User");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const toMonthKey = (date) =>
  new Date(date).toLocaleString("en-US", { month: "short", year: "2-digit" });

const calculateEscalated = (complaint) =>
  complaint.priority === "critical" || (complaint.priority === "high" && complaint.status !== "resolved");

router.use(protect, authorizeRoles("admin"));

router.get("/analytics", async (_req, res) => {
  try {
    const [complaints, feedback, users] = await Promise.all([
      Complaint.find(),
      Feedback.find(),
      User.find().select("-password"),
    ]);

    const totalComplaints = complaints.length;
    const resolvedComplaints = complaints.filter((item) => item.status === "resolved").length;
    const pendingComplaints = complaints.filter((item) => item.status !== "resolved").length;

    const statusBreakdown = complaints.reduce((acc, complaint) => {
      acc[complaint.status] = (acc[complaint.status] || 0) + 1;
      return acc;
    }, {});

    const departmentStats = complaints.reduce((acc, complaint) => {
      const key = complaint.assignedDepartment || "Unassigned";
      if (!acc[key]) {
        acc[key] = { department: key, total: 0, resolved: 0, pending: 0 };
      }
      acc[key].total += 1;
      if (complaint.status === "resolved") acc[key].resolved += 1;
      else acc[key].pending += 1;
      return acc;
    }, {});

    const categoryStats = complaints.reduce((acc, complaint) => {
      acc[complaint.category] = (acc[complaint.category] || 0) + 1;
      return acc;
    }, {});

    const monthlyTrendMap = complaints.reduce((acc, complaint) => {
      const key = toMonthKey(complaint.createdAt);
      if (!acc[key]) {
        acc[key] = { month: key, submitted: 0, resolved: 0, escalated: 0, sortDate: new Date(complaint.createdAt) };
      }
      acc[key].submitted += 1;
      if (complaint.status === "resolved") acc[key].resolved += 1;
      if (calculateEscalated(complaint)) acc[key].escalated += 1;
      return acc;
    }, {});

    const averageRating =
      feedback.length > 0 ? Number((feedback.reduce((sum, item) => sum + item.rating, 0) / feedback.length).toFixed(1)) : 0;
    const averageUrgency =
      complaints.length > 0
        ? Number((complaints.reduce((sum, item) => sum + (item.aiUrgencyScore || 0), 0) / complaints.length).toFixed(1))
        : 0;

    res.json({
      success: true,
      analytics: {
        totalComplaints,
        resolvedComplaints,
        pendingComplaints,
        totalUsers: users.length,
        totalCitizens: users.filter((user) => user.role === "citizen").length,
        totalAuthorities: users.filter((user) => user.role === "authority").length,
        totalAdmins: users.filter((user) => user.role === "admin").length,
        averageRating,
        averageUrgency,
        statusBreakdown,
        departmentStats: Object.values(departmentStats),
        categoryStats: Object.entries(categoryStats).map(([name, value]) => ({ name, value })),
        monthlyTrends: Object.values(monthlyTrendMap)
          .sort((a, b) => a.sortDate - b.sortDate)
          .map(({ sortDate, ...trend }) => trend),
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to load analytics" });
  }
});

router.get("/users", async (_req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    const complaints = await Complaint.find().select("userId assignedAuthorityId");

    const complaintCountByUser = complaints.reduce((acc, complaint) => {
      const citizenKey = complaint.userId?.toString();
      const authorityKey = complaint.assignedAuthorityId?.toString();
      if (citizenKey) acc[citizenKey] = (acc[citizenKey] || 0) + 1;
      if (authorityKey) acc[authorityKey] = (acc[authorityKey] || 0) + 1;
      return acc;
    }, {});

    res.json({
      success: true,
      users: users.map((user) => ({
        ...user.toObject(),
        complaints: complaintCountByUser[user._id.toString()] || 0,
      })),
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to load users" });
  }
});

router.get("/authority-requests", async (_req, res) => {
  try {
    const requests = await User.find({ role: "authority" }).select("-password").sort({ createdAt: -1 });
    res.json({ success: true, requests });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to load authority requests" });
  }
});

router.put("/approve-authority", async (req, res) => {
  try {
    const { userId, status } = req.body;
    const user = await User.findById(userId).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (user.role !== "authority") {
      return res.status(400).json({ message: "Only authority accounts can be reviewed here" });
    }

    user.status = status === "rejected" ? "rejected" : "active";
    await user.save();

    res.json({ success: true, user });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to update authority request" });
  }
});

module.exports = router;
