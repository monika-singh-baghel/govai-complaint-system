const Complaint = require("../models/Complaint");
const Feedback = require("../models/Feedback");
const User = require("../models/User");
const Department = require("../models/Department");
const { ROLES } = require("../utils/constants");
const catchAsync = require("../utils/catchAsync");

const getAnalytics = catchAsync(async (_req, res) => {
  const [statusBreakdown, avgRatingAgg, totalComplaints, totalCitizens, totalAuthorities] = await Promise.all([
    Complaint.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Feedback.aggregate([
      { $group: { _id: null, averageRating: { $avg: "$rating" } } },
    ]),
    Complaint.countDocuments(),
    User.countDocuments({ role: ROLES.CITIZEN }),
    User.countDocuments({ role: ROLES.AUTHORITY }),
  ]);

  const breakdown = statusBreakdown.reduce((acc, entry) => {
    acc[entry._id] = entry.count;
    return acc;
  }, {});

  res.json({
    success: true,
    analytics: {
      totals: {
        complaints: totalComplaints,
        citizens: totalCitizens,
        authorities: totalAuthorities,
      },
      statusBreakdown: breakdown,
      averageRating: avgRatingAgg[0]?.averageRating || 0,
    },
  });
});

const getUsers = catchAsync(async (_req, res) => {
  const users = await User.find().populate("department", "name");
  res.json({ success: true, users });
});

const approveAuthority = catchAsync(async (req, res) => {
  const { userId, department: departmentName } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "userId is required" });
  }

  const user = await User.findById(userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  user.role = ROLES.AUTHORITY;

  if (departmentName) {
    const department = await Department.findOneAndUpdate(
      { name: departmentName },
      { $setOnInsert: { name: departmentName } },
      { new: true, upsert: true }
    );

    const alreadyPresent = department.authorities.some((id) => id.equals(user._id));
    if (!alreadyPresent) {
      department.authorities.push(user._id);
      await department.save();
    }

    user.department = department._id;
  }

  await user.save();
  const updatedUser = await User.findById(user._id).populate("department", "name");

  res.json({ success: true, user: updatedUser });
});

module.exports = { getAnalytics, getUsers, approveAuthority };
