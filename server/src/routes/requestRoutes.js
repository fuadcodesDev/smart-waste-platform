const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  createRequest,
  getMyRequests,
  getMyRequestById,
  cancelMyRequest,
} = require("../controllers/requestController");

const router = express.Router();

// These routes are for customers only
router.use(verifyToken, requireRole("customer"));

router.post("/", createRequest);
router.get("/", getMyRequests);
router.get("/:id", getMyRequestById);
router.patch("/:id/cancel", cancelMyRequest);

module.exports = router;