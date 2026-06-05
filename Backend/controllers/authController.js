const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Department = require("../models/Department");
const { ROLES } = require("../utils/constants");
const catchAsync = require("../utils/catchAsync");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

const getUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  department: user.department,
  address: user.address,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

const register = catchAsync(async (req, res) => {
  const { name, email, password, role = ROLES.CITIZEN, phone, department: departmentName, address } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email and password are required" });
  }

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({ message: "Email already registered" });
  }

  if (!Object.values(ROLES).includes(role)) {
    return res.status(400).json({ message: "Invalid role supplied" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  let department;
  if (role === ROLES.AUTHORITY && departmentName) {
    department = await Department.findOneAndUpdate(
      { name: departmentName },
      { $setOnInsert: { name: departmentName } },
      { new: true, upsert: true }
    );
  }

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
    role,
    phone,
    department: department?._id,
    address,
  });

  if (department) {
    const alreadyPresent = department.authorities.some((authorityId) => authorityId.equals(user._id));
    if (!alreadyPresent) {
      department.authorities.push(user._id);
      await department.save();
    }
  }

  const populatedUser = await User.findById(user._id).populate("department", "name");
  const token = generateToken(user._id);

  res.status(201).json({
    success: true,
    token,
    user: getUserResponse(populatedUser),
  });
});

const login = catchAsync(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = await User.findOne({ email }).select("+password").populate("department", "name");
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const passwordMatch = await bcrypt.compare(password, user.password);
  if (!passwordMatch) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = generateToken(user._id);
  res.json({
    success: true,
    token,
    user: getUserResponse(user),
  });
});

module.exports = { register, login };
