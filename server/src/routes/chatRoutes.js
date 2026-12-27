const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const { sendMessage } = require("../controllers/chatController");

const router = express.Router();

// The assistant is for logged-in customers
router.post("/", verifyToken, requireRole("customer"), sendMessage);

module.exports = router;