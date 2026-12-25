const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getMyAssignedRequests,
  getMyRequestById,
  schedulePickup,
  recordCollection,
} = require("../controllers/operatorRequestController");

const router = express.Router();

// Every route here is for operators only
router.use(verifyToken, requireRole("operator"));

router.get("/", getMyAssignedRequests);
router.get("/:id", getMyRequestById);
router.patch("/:id/schedule", schedulePickup);
router.patch("/:id/collect", recordCollection);

module.exports = router;