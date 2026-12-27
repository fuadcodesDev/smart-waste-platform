const mongoose = require("mongoose");
const Notification = require("../models/Notification");

function getUserId(req) {
  return String(req.user.id || req.user.sub);
}

// The logged-in user's own notifications
async function getMyNotifications(req, res) {
  try {
    const { status = "", page = 1, limit = 10 } = req.query;
    const userId = getUserId(req);

    const filter = { userId };
    if (status === "unread") filter.isRead = false;

    const pageNumber = Math.max(Number(page), 1);
    const pageSize = Math.min(Math.max(Number(limit), 1), 50);

    const [total, unreadCount, notifications] = await Promise.all([
      Notification.countDocuments(filter),
      Notification.countDocuments({ userId, isRead: false }),
      Notification.find(filter)
        .sort({ createdAt: -1 })
        .skip((pageNumber - 1) * pageSize)
        .limit(pageSize),
    ]);

    res.json({
      notifications,
      unreadCount,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load notifications" });
  }
}

async function markRead(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid notification id" });
    }

    // The user id is part of the search, so nobody can touch someone else's notification
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: getUserId(req) },
      { isRead: true },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    res.json({ notification });
  } catch (error) {
    res.status(500).json({ message: "Could not update the notification" });
  }
}

async function markAllRead(req, res) {
  try {
    await Notification.updateMany({ userId: getUserId(req), isRead: false }, { isRead: true });
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ message: "Could not update notifications" });
  }
}

module.exports = { getMyNotifications, markRead, markAllRead };