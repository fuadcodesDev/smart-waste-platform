const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getAllRequests,
  getRequestById,
  approveRequest,
  reassignOperator,
  rejectRequest,
} = require("../controllers/adminRequestController");

const router = express.Router();

// Every route here is for admins only
router.use(verifyToken, requireRole("admin"));

router.get("/", getAllRequests);
router.get("/:id", getRequestById);
router.patch("/:id/approve", approveRequest);
router.patch("/:id/reassign", reassignOperator);
router.patch("/:id/reject", rejectRequest);

module.exports = router;