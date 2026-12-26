const mongoose = require("mongoose");
const { REQUEST_STATUS, PAYMENT_STATUS } = require("../constants");

const itemSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    categoryName: { type: String, required: true },
    unitPrice: { type: Number, required: true },
    estimatedWeight: { type: Number, required: true },
    actualWeight: { type: Number, default: null },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    imagePublicId: { type: String, default: "" },
        // Filled in by the operator after payment
    processingStatus: { type: String, enum: ["PENDING", "PROCESSED"], default: "PENDING" },
    recyclableWeight: { type: Number, default: null },
    nonRecyclableWeight: { type: Number, default: null },
    recyclingCenter: { type: mongoose.Schema.Types.ObjectId, ref: "RecyclingCenter", default: null },
    recyclingCenterName: { type: String, default: "" },
    processingNotes: { type: String, default: "" },
    processedAt: { type: Date, default: null },
  },
  { _id: false }
);

const timelineSchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    note: { type: String, default: "" },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const requestSchema = new mongoose.Schema(
  {
    requestNumber: { type: String, required: true, unique: true },

    customer: {
      id: { type: String, required: true },
      name: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, default: "" },
    },

    items: { type: [itemSchema], required: true },

    area: { type: mongoose.Schema.Types.ObjectId, ref: "Area", required: true },
    areaName: { type: String, required: true },
    city: { type: String, required: true },
    pickupAddress: { type: String, required: true },
    preferredDate: { type: Date, required: true },
    preferredTimeSlot: { type: String, required: true },
    instructions: { type: String, default: "" },

    estimatedFee: { type: Number, required: true },
    finalFee: { type: Number, default: null },

    status: { type: String, enum: REQUEST_STATUS, default: "REQUESTED" },
    paymentStatus: { type: String, enum: PAYMENT_STATUS, default: "UNPAID" },

    // Filled in by the admin and the operator later
    operatorId: { type: String, default: "" },
    operatorName: { type: String, default: "" },
    rejectionReason: { type: String, default: "" },
    scheduledDate: { type: Date, default: null },
    scheduledTimeSlot: { type: String, default: "" },
    collectedAt: { type: Date, default: null },
    collectionNotes: { type: String, default: "" },
    collectionProofImage: { type: String, default: "" },

    timeline: { type: [timelineSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Request", requestSchema);