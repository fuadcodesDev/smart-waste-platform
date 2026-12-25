const Notification = require("../models/Notification");

// Saves a notification for one user.
// A problem here should never break the main action, so we only log it.
async function createNotification({ userId, title, message, link = "" }) {
  try {
    await Notification.create({ userId: String(userId), title, message, link });
  } catch (error) {
    console.log("Could not save notification:", error.message);
  }
}

module.exports = { createNotification };