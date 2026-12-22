const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getActiveAreas,
  getAllAreas,
  createArea,
  updateArea,
  setAreaStatus,
  deleteArea,
} = require("../controllers/areaController");

const router = express.Router();

// Public
router.get("/", getActiveAreas);

// Admin only
router.get("/admin/all", verifyToken, requireRole("admin"), getAllAreas);
router.post("/", verifyToken, requireRole("admin"), createArea);
router.put("/:id", verifyToken, requireRole("admin"), updateArea);
router.patch("/:id/status", verifyToken, requireRole("admin"), setAreaStatus);
router.delete("/:id", verifyToken, requireRole("admin"), deleteArea);

module.exports = router;