const crypto = require("crypto");
const mongoose = require("mongoose");
const Payment = require("../models/Payment");
const Request = require("../models/Request");
const { createGatewaySession } = require("../config/sslcommerz");
const {
  processPaymentCallback,
  markPaymentFailed,
  markPaymentCancelled,
} = require("../utils/paymentProcessor");

function getUserId(req) {
  return String(req.user.id || req.user.sub);
}

// Where the customer lands after the gateway. The page checks the real result itself.
function resultUrl(tranId) {
  return `${process.env.CLIENT_URL}/dashboard/payments/result?tran_id=${encodeURIComponent(
    tranId || ""
  )}`;
}

// The customer clicks Pay Now
async function createCheckout(req, res) {
  try {
    const { requestId } = req.body;

    if (!mongoose.isValidObjectId(requestId)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    // The customer id is part of the search, so nobody can pay for someone else's request
    const request = await Request.findOne({
      _id: requestId,
      "customer.id": getUserId(req),
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }
    if (request.paymentStatus === "PAID") {
      return res.status(400).json({ message: "This request has already been paid" });
    }
    if (request.status !== "AWAITING_PAYMENT" || request.finalFee === null) {
      return res.status(400).json({ message: "This request is not ready for payment yet" });
    }

    // An older unfinished attempt is replaced by this new one
    const unfinished = await Payment.findOne({ request: request._id, status: "PENDING" });
    if (unfinished) {
      await markPaymentCancelled(unfinished);
    }

    const tranId = `TXN${Date.now()}${crypto.randomBytes(6).toString("hex")}`;
    const serverUrl = process.env.SERVER_URL;

    // The amount comes from the saved final fee, never from the browser
    const gatewayUrl = await createGatewaySession({
      total_amount: request.finalFee.toFixed(2),
      currency: "BDT",
      tran_id: tranId,
      success_url: `${serverUrl}/api/payments/gateway/success`,
      fail_url: `${serverUrl}/api/payments/gateway/fail`,
      cancel_url: `${serverUrl}/api/payments/gateway/cancel`,
            ipn_url: `${serverUrl}/api/payments/gateway/ipn`,
      cus_name: request.customer.name,
      cus_email: request.customer.email,
      cus_add1: request.pickupAddress,
      cus_city: request.city,
      cus_country: "Bangladesh",
      cus_phone: request.customer.phone || "01700000000",
      shipping_method: "NO",
      product_name: `Waste collection ${request.requestNumber}`,
      product_category: "Service",
      product_profile: "non-physical-goods",
    });

    await Payment.create({
      request: request._id,
      requestNumber: request.requestNumber,
      customerId: getUserId(req),
      amount: request.finalFee,
      currency: "BDT",
      tranId,
    });

    request.paymentStatus = "PENDING";
    await request.save();

    res.json({ url: gatewayUrl });
  } catch (error) {
    res.status(500).json({ message: error.message || "Could not start the payment" });
  }
}

// The gateway sends the customer here after a payment attempt (browser POST, no login token)
async function gatewaySuccess(req, res) {
  const { tran_id: tranId, val_id: valId } = req.body || {};

  try {
    if (tranId) {
      await processPaymentCallback({ tranId, valId });
    }
  } catch (error) {
    console.log("Could not process payment callback:", error.message);
  }

  // 303 turns the gateway's POST into a normal page visit
  res.redirect(303, resultUrl(tranId));
}

async function gatewayFail(req, res) {
  const { tran_id: tranId, error } = req.body || {};

  try {
    const payment = tranId ? await Payment.findOne({ tranId }) : null;
    if (payment) {
      await markPaymentFailed(payment, error || "The payment failed");
    }
  } catch (err) {
    console.log("Could not save failed payment:", err.message);
  }

  res.redirect(303, resultUrl(tranId));
}

async function gatewayCancel(req, res) {
  const { tran_id: tranId } = req.body || {};

  try {
    const payment = tranId ? await Payment.findOne({ tranId }) : null;
    if (payment) {
      await markPaymentCancelled(payment);
    }
  } catch (err) {
    console.log("Could not save cancelled payment:", err.message);
  }

  res.redirect(303, resultUrl(tranId));
}

// The result page asks for the real payment status from our own database
async function verifyPayment(req, res) {
  try {
    const payment = await Payment.findOne({
      tranId: req.query.tran_id,
      customerId: getUserId(req),
    });

    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json({ payment });
  } catch (error) {
    res.status(500).json({ message: "Could not load the payment" });
  }
}

async function getMyPayments(req, res) {
  try {
    const { search = "", status = "", page = 1, limit = 10 } = req.query;

    const filter = { customerId: getUserId(req) };
    if (search) filter.requestNumber = { $regex: search, $options: "i" };
    if (status) filter.status = status;

    const pageNumber = Math.max(Number(page), 1);
    const pageSize = Math.max(Number(limit), 1);

    const total = await Payment.countDocuments(filter);
    const payments = await Payment.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.json({
      payments,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load your payments" });
  }
}

async function getMyPaymentById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid payment id" });
    }

    const payment = await Payment.findOne({
      _id: req.params.id,
      customerId: getUserId(req),
    });
    if (!payment) {
      return res.status(404).json({ message: "Payment not found" });
    }

    res.json({ payment });
  } catch (error) {
    res.status(500).json({ message: "Could not load the payment" });
  }
}

// SSLCommerz calls this by itself after a payment, even if the customer closed the browser.
// It is checked with the gateway like every other payment message, so it cannot be faked.
async function gatewayIpn(req, res) {
  const { tran_id: tranId, val_id: valId } = req.body || {};

  try {
    if (tranId && valId) {
      await processPaymentCallback({ tranId, valId });
    }

    res.json({ received: true });
  } catch (error) {
    console.log("Could not process IPN:", error.message);
    res.status(500).json({ received: false });
  }
}

module.exports = {
  createCheckout,
  gatewaySuccess,
  gatewayFail,
  gatewayCancel,
  verifyPayment,
  getMyPayments,
  getMyPaymentById,
  gatewayIpn,
};