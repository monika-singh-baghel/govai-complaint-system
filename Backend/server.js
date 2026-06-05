const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const { ensureDemoAdmin } = require("./utils/seedDemoAdmin");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

dotenv.config();

const app = express();

const corsOptions = {
  origin: process.env.CLIENT_ORIGINS?.split(",") || ["http://localhost:8080", "http://localhost:3000"],
  credentials: true,
};

app.use(cors(corsOptions));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

app.get("/", (req, res) => {
  res.send("API is running...");
});

const authRoutes = require("./routes/auth");
app.use("/api/auth", authRoutes); 
const complaintRoutes = require("./routes/Complaint");
app.use("/api/complaints", complaintRoutes);
const feedbackRoutes = require("./routes/feedback");
app.use("/api/feedback", feedbackRoutes);
const notificationRoutes = require("./routes/notification");
app.use("/api/notifications", notificationRoutes);
const userRoutes = require("./routes/user");
app.use("/api/users", userRoutes);
const adminRoutes = require("./routes/adminRoutes");
app.use("/api/admin", adminRoutes);
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    await ensureDemoAdmin();
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (error) {
    console.error("[server] failed to start", error.message);
    process.exit(1);
  }
};

startServer();
