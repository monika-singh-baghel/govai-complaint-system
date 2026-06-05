const User = require("../models/User");
const Department = require("../models/Department");
const { ROLES } = require("../utils/constants");
const catchAsync = require("../utils/catchAsync");

const getProfile = catchAsync(async (req, res) => {
  const user = await User.findById(req.user._id).populate("department", "name");
  res.json({ success: true, user });
});

const updateProfile = catchAsync(async (req, res) => {
  const { name, phone, address, department: departmentName } = req.body;
  const user = await User.findById(req.user._id);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (typeof name !== "undefined") user.name = name;
  if (typeof phone !== "undefined") user.phone = phone;
  if (typeof address !== "undefined") user.address = address;

  if (departmentName && user.role === ROLES.AUTHORITY) {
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

module.exports = { getProfile, updateProfile };
