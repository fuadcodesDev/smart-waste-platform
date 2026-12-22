const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getOperators,
  getOperatorById,
  updateOperator,
  setOperatorStatus,
  deleteOperator,
} = require("../controllers/operatorController");

const router = express.Router();

// Every operator route is for admins only
router.use(verifyToken, requireRole("admin"));

router.get("/", getOperators);
router.get("/:id", getOperatorById);
router.put("/:id", updateOperator);
router.patch("/:id/status", setOperatorStatus);
router.delete("/:id", deleteOperator);

module.exports = router;