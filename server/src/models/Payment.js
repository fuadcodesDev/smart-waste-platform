const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    request: { type: mongoose.Schema.Types.ObjectId, ref: "Request", required: true },
    requestNumber: { type: String, required: true },
    customerId: { type: String, required: true },

    amount: { type: Number, required: true },
    currency: { type: String, default: "BDT" },

    // Our own unique id for this payment attempt
    tranId: { type: String, required: true, unique: true },

    // Filled in after the gateway confirms the payment
    valId: { type: String, default: "" },
    transactionId: { type: String, default: "" },
    method: { type: String, default: "" },

    status: {
      type: String,
      enum: ["PENDING", "PAID", "FAILED", "CANCELLED"],
      default: "PENDING",
    },
    paidAt: { type: Date, default: null },
    failureReason: { type: String, default: "" },
  },
  { timestamps: true }
);

// A request can only ever have one successful payment
paymentSchema.index(
  { request: 1 },
  { unique: true, partialFilterExpression: { status: "PAID" } }
);

// The same bank transaction can only be saved once
paymentSchema.index(
  { transactionId: 1 },
  { unique: true, partialFilterExpression: { status: "PAID" } }
);

module.exports = mongoose.model("Payment", paymentSchema);