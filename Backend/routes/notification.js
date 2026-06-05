const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");

router.get("/", async (req, res) => {
  try {
    const { userId, role } = req.query;
    const query = { $or: [] };

    if (userId) {
      query.$or.push({ userId });
    }
    if (role) {
      query.$or.push({ role, userId: null });
    }
    if (query.$or.length === 0) {
      delete query.$or;
    }

    const notifications = await Notification.find(query).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching notifications" });
  }
});

router.get("/:userId", async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.params.userId }).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching notifications" });
  }
});

router.put("/:id/read", async (req, res) => {
  try {
    const { read = true } = req.body;
    const updated = await Notification.findByIdAndUpdate(req.params.id, { isRead: read }, { new: true });
    res.json(updated);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error updating notification" });
  }
});

router.put("/read-all", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const role = req.headers["x-user-role"];
    await Notification.updateMany(
      {
        $or: [{ userId }, { role, userId: null }],
      },
      { isRead: true }
    );
    res.status(204).send();
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error updating notifications" });
  }
});

router.delete("/clear", async (req, res) => {
  try {
    const userId = req.headers["x-user-id"];
    const role = req.headers["x-user-role"];
    await Notification.deleteMany({
      $or: [{ userId }, { role, userId: null }],
    });
    res.status(204).send();
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error clearing notifications" });
  }
});

module.exports = router;
