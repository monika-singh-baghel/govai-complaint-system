const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const User = require("../models/User");

dotenv.config();

const getArgValue = (flag) => {
  const index = process.argv.indexOf(flag);
  if (index === -1) return "";
  return process.argv[index + 1] || "";
};

const adminName = process.env.ADMIN_NAME || getArgValue("--name") || "System Admin";
const adminEmail = (process.env.ADMIN_EMAIL || getArgValue("--email") || "").toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD || getArgValue("--password") || "";

if (!adminEmail || !adminPassword) {
  console.error("Usage: node scripts/seedAdmin.js --email admin@example.com --password yourPassword [--name \"Admin Name\"]");
  console.error("You can also set ADMIN_EMAIL, ADMIN_PASSWORD, and optional ADMIN_NAME in the environment.");
  process.exit(1);
}

const run = async () => {
  try {
    await connectDB();

    const passwordHash = await bcrypt.hash(adminPassword, 10);
    const existingUser = await User.findOne({ email: adminEmail }).select("+password");

    if (existingUser) {
      existingUser.name = adminName || existingUser.name;
      existingUser.password = passwordHash;
      existingUser.role = "admin";
      existingUser.status = "active";
      await existingUser.save();

      console.log(`Admin updated: ${adminEmail}`);
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: passwordHash,
        role: "admin",
        status: "active",
      });

      console.log(`Admin created: ${adminEmail}`);
    }
  } catch (error) {
    console.error("Failed to seed admin:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();
