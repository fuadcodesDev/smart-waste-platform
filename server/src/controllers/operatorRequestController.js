const mongoose = require("mongoose");
const Request = require("../models/Request");
const { TIME_SLOTS } = require("../constants");
const { createNotification } = require("../utils/notify");

function getUserId(req) {
  return String(req.user.id || req.user.sub);
}

// Stops special characters in the search box from breaking the search
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Finds a request, but only if it is assigned to the logged-in operator
async function findMyRequest(req) {
  if (!mongoose.isValidObjectId(req.params.id)) return null;

  return Request.findOne({ _id: req.params.id, operatorId: getUserId(req) });
}

async function getMyAssignedRequests(req, res) {
  try {
    const { search = "", status = "", sort = "newest", page = 1, limit = 10 } = req.query;

    const filter = { operatorId: getUserId(req) };

    if (search) {
      const pattern = escapeRegex(search);
      filter.$or = [
        { requestNumber: { $regex: pattern, $options: "i" } },
        { "customer.name": { $regex: pattern, $options: "i" } },
      ];
    }
    if (status) filter.status = status;

    const pageNumber = Math.max(Number(page), 1);
    const pageSize = Math.max(Number(limit), 1);

    const total = await Request.countDocuments(filter);
    const requests = await Request.find(filter)
      .sort({ createdAt: sort === "oldest" ? 1 : -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.json({
      requests,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load your requests" });
  }
}

async function getMyRequestById(req, res) {
  try {
    const request = await findMyRequest(req);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json({ request });
  } catch (error) {
    res.status(500).json({ message: "Could not load the request" });
  }
}

// Step 2: confirm the pickup date and time
async function schedulePickup(req, res) {
  try {
    const request = await findMyRequest(req);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!["APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({ message: "This request cannot be scheduled right now" });
    }

    const { scheduledDate, scheduledTimeSlot } = req.body;

    const date = new Date(scheduledDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({ message: "Select a pickup date" });
    }
    if (date < today) {
      return res.status(400).json({ message: "Pickup date cannot be in the past" });
    }
    if (!TIME_SLOTS.includes(scheduledTimeSlot)) {
      return res.status(400).json({ message: "Select a pickup time slot" });
    }

    request.scheduledDate = date;
    request.scheduledTimeSlot = scheduledTimeSlot;
    request.status = "SCHEDULED";
    request.timeline.push({
      status: "SCHEDULED",
      note: `Pickup confirmed for ${date.toDateString()}, ${scheduledTimeSlot}`,
    });
    await request.save();

    await createNotification({
      userId: request.customer.id,
      title: "Pickup scheduled",
      message: `Your pickup for ${request.requestNumber} is set for ${date.toDateString()}, ${scheduledTimeSlot}.`,
      link: `/dashboard/requests/${request._id}`,
    });

    res.json({ message: "Pickup schedule saved", request });
  } catch (error) {
    res.status(500).json({ message: "Could not save the schedule" });
  }
}

// Step 3 and the fee calculation: record the real weights
async function recordCollection(req, res) {
  try {
    const request = await findMyRequest(req);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "SCHEDULED") {
      return res.status(400).json({
        message: "Waste can only be recorded after the pickup is scheduled",
      });
    }

    const { weights, notes, proofImage, proofImagePublicId } = req.body;

    if (!weights || typeof weights !== "object") {
      return res.status(400).json({ message: "Enter the actual weight for every category" });
    }

    // Every category in the request needs a valid weight
    for (const item of request.items) {
      const weight = Number(weights[String(item.category)]);

      if (Number.isNaN(weight) || weight <= 0) {
        return res.status(400).json({
          message: `Enter a weight greater than 0 for ${item.categoryName}`,
        });
      }
      if (weight > 5000) {
        return res.status(400).json({
          message: `The weight for ${item.categoryName} looks too large`,
        });
      }
    }

    // Save the weights and add up the fee using the prices saved on the request
    let finalFee = 0;

    for (const item of request.items) {
      item.actualWeight = Number(weights[String(item.category)]);
      finalFee += item.actualWeight * item.unitPrice;
    }

    request.finalFee = Math.round(finalFee * 100) / 100;
    request.collectedAt = new Date();
    request.collectionNotes = notes || "";
    request.collectionProofImage = proofImage || "";

    request.timeline.push({ status: "COLLECTED", note: "Waste collected and weighed" });

    request.status = "AWAITING_PAYMENT";
    request.timeline.push({
      status: "AWAITING_PAYMENT",
      note: `Final fee is ${request.finalFee} BDT`,
    });

    await request.save();

    await createNotification({
      userId: request.customer.id,
      title: "Waste collected",
      message: `Your waste for ${request.requestNumber} was collected. The final fee is ৳${request.finalFee}. Please pay to continue.`,
      link: `/dashboard/requests/${request._id}`,
    });

    res.json({ message: "Collection saved", request });
  } catch (error) {
    res.status(500).json({ message: "Could not save the collection" });
  }
}

module.exports = {
  getMyAssignedRequests,
  getMyRequestById,
  schedulePickup,
  recordCollection,
};