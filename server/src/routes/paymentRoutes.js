const express = require("express");
const { verifyToken, requireRole } = require("../middleware/auth");
const {
  createCheckout,
  gatewaySuccess,
  gatewayFail,
  gatewayCancel,
  verifyPayment,
  getMyPayments,
  getMyPaymentById,
} = require("../controllers/paymentController");

const router = express.Router();

// Public: the payment gateway sends the customer's browser here.
// These routes never trust the message. The success route asks the gateway to confirm it.
router.post("/gateway/success", gatewaySuccess);
router.post("/gateway/fail", gatewayFail);
router.post("/gateway/cancel", gatewayCancel);

// Everything below is for customers only
router.use(verifyToken, requireRole("customer"));

router.post("/checkout", createCheckout);
router.get("/verify", verifyPayment);
router.get("/", getMyPayments);
router.get("/:id", getMyPaymentById);

module.exports = router;