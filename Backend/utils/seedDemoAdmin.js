const bcrypt = require("bcryptjs");
const User = require("../models/User");

const DEFAULT_ADMIN = {
  name: process.env.ADMIN_NAME || "Monika Demo Admin",
  email: (process.env.ADMIN_EMAIL || "admin@govai.local").toLowerCase(),
  password: process.env.ADMIN_PASSWORD || "Admin@123",
};

const ensureDemoAdmin = async () => {
  const existingUser = await User.findOne({ email: DEFAULT_ADMIN.email }).select("+password");
  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN.password, 10);

  if (existingUser) {
    let changed = false;

    if (existingUser.name !== DEFAULT_ADMIN.name) {
      existingUser.name = DEFAULT_ADMIN.name;
      changed = true;
    }
    if (existingUser.role !== "admin") {
      existingUser.role = "admin";
      changed = true;
    }
    if (existingUser.status !== "active") {
      existingUser.status = "active";
      changed = true;
    }

    const passwordMatches = await bcrypt.compare(DEFAULT_ADMIN.password, existingUser.password);
    if (!passwordMatches) {
      existingUser.password = passwordHash;
      changed = true;
    }

    if (changed) {
      await existingUser.save();
      console.log(`[admin] demo admin updated: ${DEFAULT_ADMIN.email}`);
    } else {
      console.log(`[admin] demo admin ready: ${DEFAULT_ADMIN.email}`);
    }

    return DEFAULT_ADMIN;
  }

  await User.create({
    name: DEFAULT_ADMIN.name,
    email: DEFAULT_ADMIN.email,
    password: passwordHash,
    role: "admin",
    status: "active",
  });

  console.log(`[admin] demo admin created: ${DEFAULT_ADMIN.email}`);
  return DEFAULT_ADMIN;
};

module.exports = { ensureDemoAdmin, DEFAULT_ADMIN };
