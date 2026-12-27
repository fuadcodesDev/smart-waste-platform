const mongoose = require("mongoose");
const Request = require("../models/Request");
const Category = require("../models/Category");
const Area = require("../models/Area");
const Counter = require("../models/Counter");
const { TIME_SLOTS, CANCELLABLE_STATUSES } = require("../constants");
const User = require("../models/User");
const { createNotification } = require("../utils/notify");
// The token holds the logged-in user. The id is stored as "id" (and as "sub").
function getUserId(req) {
  return req.user.id || req.user.sub;
}

// Makes numbers like REQ-000001, REQ-000002 ...
async function getNextRequestNumber() {
  const counter = await Counter.findOneAndUpdate(
    { name: "request" },
    { $inc: { value: 1 } },
    { new: true, upsert: true }
  );

  return `REQ-${String(counter.value).padStart(6, "0")}`;
}

// Checks the form data and returns the first error message, or null
function validateRequestData(data) {
  if (!Array.isArray(data.items) || data.items.length === 0) {
    return "Select at least one waste category";
  }

  const usedCategories = [];

  for (const item of data.items) {
    if (!mongoose.isValidObjectId(item.categoryId)) {
      return "One of the selected categories is not valid";
    }
    if (usedCategories.includes(String(item.categoryId))) {
      return "Each category can only be selected once";
    }
    usedCategories.push(String(item.categoryId));

    const weight = Number(item.estimatedWeight);
    if (Number.isNaN(weight) || weight <= 0) {
      return "Enter an estimated weight greater than 0 for every category";
    }
    if (weight > 1000) {
      return "Estimated weight cannot be more than 1000 kg per category";
    }
  }

  if (!mongoose.isValidObjectId(data.areaId)) {
    return "Select a service area";
  }
  if (!data.pickupAddress || !data.pickupAddress.trim()) {
    return "Pickup address is required";
  }

  const date = new Date(data.preferredDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(date.getTime())) {
    return "Preferred pickup date is required";
  }
  if (date < today) {
    return "Preferred pickup date cannot be in the past";
  }
  if (!TIME_SLOTS.includes(data.preferredTimeSlot)) {
    return "Select a preferred time slot";
  }

  return null;
}

async function createRequest(req, res) {
  try {
    const errorMessage = validateRequestData(req.body);
    if (errorMessage) {
      return res.status(400).json({ message: errorMessage });
    }

    const { items, areaId, pickupAddress, preferredDate, preferredTimeSlot, instructions } =
      req.body;

    // Only active areas are allowed
    const area = await Area.findOne({ _id: areaId, isActive: true });
    if (!area) {
      return res.status(400).json({ message: "This service area is not available" });
    }

    // Prices come from the database, never from the browser
    const categoryIds = items.map((item) => item.categoryId);
    const categories = await Category.find({ _id: { $in: categoryIds }, isActive: true });

    if (categories.length !== items.length) {
      return res
        .status(400)
        .json({ message: "One of the selected categories is not available" });
    }

    let estimatedFee = 0;

    const requestItems = items.map((item) => {
      const category = categories.find((c) => String(c._id) === String(item.categoryId));
      const weight = Number(item.estimatedWeight);

      estimatedFee += weight * category.pricePerKg;

      return {
        category: category._id,
        categoryName: category.name,
        unitPrice: category.pricePerKg,
        estimatedWeight: weight,
        description: item.description || "",
        image: item.image || "",
        imagePublicId: item.imagePublicId || "",
      };
    });

    const request = await Request.create({
      requestNumber: await getNextRequestNumber(),
      customer: {
        id: getUserId(req),
        name: req.user.name,
        email: req.user.email,
        phone: req.user.phone || "",
      },
      items: requestItems,
      area: area._id,
      areaName: area.name,
      city: area.city,
      pickupAddress: pickupAddress.trim(),
      preferredDate,
      preferredTimeSlot,
      instructions: instructions || "",
      estimatedFee,
      status: "REQUESTED",
      paymentStatus: "UNPAID",
      timeline: [{ status: "REQUESTED", note: "Request submitted" }],
    });
    // Tell every admin that a new request arrived
    const admins = await User.find({ role: "admin" }).select("_id");

    for (const admin of admins) {
      await createNotification({
        userId: admin._id,
        title: "New collection request",
        message: `${req.user.name} submitted request ${request.requestNumber}.`,
        link: `/admin/requests/${request._id}`,
      });
    }
    res.status(201).json({ message: "Request submitted", request });
  } catch (error) {
    res.status(500).json({ message: "Could not submit the request" });
  }
}

// The logged-in customer's own requests
async function getMyRequests(req, res) {
  try {
    const { search = "", status = "", sort = "newest", page = 1, limit = 10 } = req.query;

    const filter = { "customer.id": getUserId(req) };
    if (search) filter.requestNumber = { $regex: search, $options: "i" };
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
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    // The customer id is part of the search, so nobody can open someone else's request
    const request = await Request.findOne({
      _id: req.params.id,
      "customer.id": getUserId(req),
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json({ request });
  } catch (error) {
    res.status(500).json({ message: "Could not load the request" });
  }
}

async function cancelMyRequest(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const request = await Request.findOne({
      _id: req.params.id,
      "customer.id": getUserId(req),
    });

    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!CANCELLABLE_STATUSES.includes(request.status)) {
      return res.status(400).json({
        message: "This request can no longer be cancelled because collection has started",
      });
    }

    request.status = "CANCELLED";
    request.timeline.push({ status: "CANCELLED", note: "Cancelled by the customer" });
    await request.save();

    res.json({ message: "Request cancelled", request });
  } catch (error) {
    res.status(500).json({ message: "Could not cancel the request" });
  }
}

module.exports = {
  createRequest,
  getMyRequests,
  getMyRequestById,
  cancelMyRequest,
};