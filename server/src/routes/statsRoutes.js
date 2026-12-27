const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getCustomerStats,
  getOperatorStats,
  getAdminStats,
} = require("../controllers/statsController");

const router = express.Router();

router.use(verifyToken);

// Each dashboard can only be loaded by its own role
router.get("/customer", requireRole("customer"), getCustomerStats);
router.get("/operator", requireRole("operator"), getOperatorStats);
router.get("/admin", requireRole("admin"), getAdminStats);

module.exports = router;