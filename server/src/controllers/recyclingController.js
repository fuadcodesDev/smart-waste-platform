const mongoose = require("mongoose");
const Request = require("../models/Request");
const RecyclingCenter = require("../models/RecyclingCenter");
const { createNotification } = require("../utils/notify");

function getUserId(req) {
  return String(req.user.id || req.user.sub);
}

// Stops special characters in the search box from breaking the search
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Rounds to 2 decimals, so 0.1 + 0.2 is compared as 0.3
function round(number) {
  return Math.round(number * 100) / 100;
}

// Only paid or completed requests belong to the logged-in operator
const recyclingStatuses = ["PAID", "COMPLETED"];

async function getRecyclingRequests(req, res) {
  try {
    const { search = "", status = "", page = 1, limit = 10 } = req.query;

    const filter = {
      operatorId: getUserId(req),
      status: { $in: recyclingStatuses },
    };

    if (recyclingStatuses.includes(status)) filter.status = status;
    if (search) filter.requestNumber = { $regex: escapeRegex(search), $options: "i" };

    const pageNumber = Math.max(Number(page), 1);
    const pageSize = Math.max(Number(limit), 1);

    const total = await Request.countDocuments(filter);
    const requests = await Request.find(filter)
      .sort({ updatedAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.json({
      requests,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load recycling requests" });
  }
}

async function getRecyclingRequestById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const request = await Request.findOne({
      _id: req.params.id,
      operatorId: getUserId(req),
      status: { $in: recyclingStatuses },
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json({ request });
  } catch (error) {
    res.status(500).json({ message: "Could not load the request" });
  }
}

async function getActiveCenters(req, res) {
  try {
    const centers = await RecyclingCenter.find({ isActive: true }).sort({ name: 1 });
    res.json({ centers });
  } catch (error) {
    res.status(500).json({ message: "Could not load recycling centers" });
  }
}

// Save the recycling result for one waste category of a request
async function saveItemRecycling(req, res) {
  try {
    const { id, categoryId } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const request = await Request.findOne({ _id: id, operatorId: getUserId(req) });
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "PAID") {
      return res.status(400).json({
        message: "Recycling can only be recorded for paid requests that are not completed",
      });
    }

    const item = request.items.find((entry) => String(entry.category) === categoryId);
    if (!item) {
      return res.status(404).json({ message: "This category is not part of the request" });
    }

    const recyclable = Number(req.body.recyclableWeight);
    const nonRecyclable = Number(req.body.nonRecyclableWeight);

    if (Number.isNaN(recyclable) || Number.isNaN(nonRecyclable)) {
      return res.status(400).json({ message: "Enter both the recyclable and non-recyclable weights" });
    }
    if (recyclable < 0 || nonRecyclable < 0) {
      return res.status(400).json({ message: "Weights cannot be negative" });
    }

    // Recyclable + non-recyclable must equal the weight that was collected
    if (round(recyclable + nonRecyclable) !== round(item.actualWeight)) {
      return res.status(400).json({
        message: `Recyclable and non-recyclable weight must add up to the collected weight (${item.actualWeight} kg)`,
      });
    }

    // The recycling center is optional, but it must be an active one
    let center = null;

    if (req.body.recyclingCenterId) {
      if (!mongoose.isValidObjectId(req.body.recyclingCenterId)) {
        return res.status(400).json({ message: "Select a valid recycling center" });
      }

      center = await RecyclingCenter.findOne({
        _id: req.body.recyclingCenterId,
        isActive: true,
      });
      if (!center) {
        return res.status(400).json({ message: "This recycling center is not available" });
      }
    }

    item.recyclableWeight = round(recyclable);
    item.nonRecyclableWeight = round(nonRecyclable);
    item.recyclingCenter = center ? center._id : null;
    item.recyclingCenterName = center ? center.name : "";
    item.processingNotes = (req.body.notes || "").trim();
    item.processingStatus = "PROCESSED";
    item.processedAt = new Date();

    await request.save();

    res.json({ message: `${item.categoryName} saved`, request });
  } catch (error) {
    res.status(500).json({ message: "Could not save the recycling information" });
  }
}

// Mark the whole request as completed
async function completeRequest(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const request = await Request.findOne({
      _id: req.params.id,
      operatorId: getUserId(req),
    });
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "PAID") {
      return res.status(400).json({ message: "Only paid requests can be completed" });
    }

    const notDone = request.items.filter((item) => item.processingStatus !== "PROCESSED");
    if (notDone.length > 0) {
      return res.status(400).json({
        message: `Process every category first. Still waiting: ${notDone
          .map((item) => item.categoryName)
          .join(", ")}`,
      });
    }

    request.status = "COMPLETED";
    request.timeline.push({ status: "COMPLETED", note: "Waste sorted and recycled" });
    await request.save();

    await createNotification({
      userId: request.customer.id,
      title: "Recycling completed",
      message: `Your waste for ${request.requestNumber} has been sorted and recycled. See the recycling summary.`,
      link: `/dashboard/requests/${request._id}`,
    });

    res.json({ message: "Request completed", request });
  } catch (error) {
    res.status(500).json({ message: "Could not complete the request" });
  }
}

module.exports = {
  getRecyclingRequests,
  getRecyclingRequestById,
  getActiveCenters,
  saveItemRecycling,
  completeRequest,
};