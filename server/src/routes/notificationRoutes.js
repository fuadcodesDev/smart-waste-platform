const express = require("express");
const { verifyToken } = require("../middleware/auth");
const {
  getMyNotifications,
  markRead,
  markAllRead,
} = require("../controllers/notificationController");

const router = express.Router();

// Every role has its own notifications, so any logged-in user can use these routes
router.use(verifyToken);

router.get("/", getMyNotifications);
router.patch("/read-all", markAllRead);
router.patch("/:id/read", markRead);

module.exports = router;