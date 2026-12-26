const Payment = require("../models/Payment");
const Request = require("../models/Request");
const { validateGatewayPayment } = require("../config/sslcommerz");
const { createNotification } = require("./notify");

// A failed payment never marks the request as paid. The customer can try again.
async function markPaymentFailed(payment, reason) {
  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, status: "PENDING" },
    { status: "FAILED", failureReason: reason },
    { new: true }
  );

  if (updated) {
    await Request.updateOne(
      { _id: payment.request, paymentStatus: "PENDING" },
      { paymentStatus: "FAILED" }
    );
  }

  return updated;
}

// The customer closed the payment page, so the request goes back to unpaid
async function markPaymentCancelled(payment) {
  const updated = await Payment.findOneAndUpdate(
    { _id: payment._id, status: "PENDING" },
    { status: "CANCELLED", failureReason: "Cancelled by the customer" },
    { new: true }
  );

  if (updated) {
    await Request.updateOne(
      { _id: payment.request, paymentStatus: "PENDING" },
      { paymentStatus: "UNPAID" }
    );
  }

  return updated;
}

// Called when the gateway sends the customer back after paying.
// We never trust that message: we ask the gateway ourselves.
// Safe to call many times, because a payment can only become PAID once.
async function processPaymentCallback({ tranId, valId }) {
  const payment = await Payment.findOne({ tranId });
  if (!payment) {
    return { outcome: "not_found" };
  }

  if (payment.status === "PAID") {
    return { outcome: "paid", payment };
  }

  if (!valId) {
    return { outcome: "pending", payment };
  }

  // Server-side verification with SSLCommerz
  const gateway = await validateGatewayPayment(valId);

  if (!["VALID", "VALIDATED"].includes(gateway.status)) {
    await markPaymentFailed(payment, "The gateway did not confirm this payment");
    return { outcome: "failed", payment: await Payment.findById(payment._id) };
  }

  // The money was taken. Check that the details match what we asked for.
  const amountMatches = Math.abs(Number(gateway.amount) - payment.amount) < 0.01;
  const currencyMatches = gateway.currency_type === payment.currency;
  const tranMatches = gateway.tran_id === payment.tranId;

  if (!amountMatches || !currencyMatches || !tranMatches) {
    console.log("Payment mismatch", {
      expected: { tranId: payment.tranId, amount: payment.amount, currency: payment.currency },
      received: {
        tranId: gateway.tran_id,
        amount: gateway.amount,
        currency: gateway.currency_type,
      },
    });
    await markPaymentFailed(payment, "Paid amount did not match the request");
    return { outcome: "mismatch", payment: await Payment.findById(payment._id) };
  }

  // Move to PAID in one step. Only one caller can win this.
  // A payment that failed or was cancelled earlier can still be accepted,
  // for example when the customer paid on an old payment page.
  let paidPayment;

  try {
    paidPayment = await Payment.findOneAndUpdate(
      { _id: payment._id, status: { $in: ["PENDING", "FAILED", "CANCELLED"] } },
      {
        status: "PAID",
        valId,
        transactionId: gateway.bank_tran_id || valId,
        method: gateway.card_type || "gateway",
        paidAt: new Date(),
        failureReason: "",
      },
      { new: true }
    );
  } catch (error) {
    // The unique indexes refused it: this request or transaction is already paid
    console.log("Duplicate payment blocked for", payment.tranId);
    return { outcome: "duplicate", payment: await Payment.findById(payment._id) };
  }

  if (!paidPayment) {
    // Another call already handled this payment
    const current = await Payment.findById(payment._id);
    return { outcome: current.status === "PAID" ? "paid" : "failed", payment: current };
  }

  const request = await Request.findOneAndUpdate(
    { _id: paidPayment.request, status: "AWAITING_PAYMENT" },
    {
      status: "PAID",
      paymentStatus: "PAID",
      $push: {
        timeline: {
          status: "PAID",
          note: `Payment of ${paidPayment.amount} ${paidPayment.currency} received`,
        },
      },
    },
    { new: true }
  );

  if (request) {
    await createNotification({
      userId: request.customer.id,
      title: "Payment completed",
      message: `We received your payment for ${request.requestNumber}. Thank you!`,
      link: `/dashboard/requests/${request._id}`,
    });

    if (request.operatorId) {
      await createNotification({
        userId: request.operatorId,
        title: "Request paid",
        message: `${request.requestNumber} is paid. You can now record the recycling.`,
        link: `/operator/requests/${request._id}`,
      });
    }
  }

  return { outcome: "paid", payment: paidPayment };
}

module.exports = { processPaymentCallback, markPaymentFailed, markPaymentCancelled };