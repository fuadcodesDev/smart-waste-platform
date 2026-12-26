const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  getRecyclingRequests,
  getRecyclingRequestById,
  getActiveCenters,
  saveItemRecycling,
  completeRequest,
} = require("../controllers/recyclingController");

const router = express.Router();

// Every route here is for operators only
router.use(verifyToken, requireRole("operator"));

router.get("/", getRecyclingRequests);
router.get("/centers", getActiveCenters);
router.get("/:id", getRecyclingRequestById);
router.patch("/:id/items/:categoryId", saveItemRecycling);
router.patch("/:id/complete", completeRequest);

module.exports = router;