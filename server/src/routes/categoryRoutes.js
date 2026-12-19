const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getActiveCategories,
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const router = express.Router();

// Public
router.get("/", getActiveCategories);

// Admin only
router.get("/admin/all", verifyToken, requireRole("admin"), getAllCategories);
router.post("/", verifyToken, requireRole("admin"), createCategory);
router.put("/:id", verifyToken, requireRole("admin"), updateCategory);
router.delete("/:id", verifyToken, requireRole("admin"), deleteCategory);

// Public (keep this last)
router.get("/:id", getCategoryById);

module.exports = router;