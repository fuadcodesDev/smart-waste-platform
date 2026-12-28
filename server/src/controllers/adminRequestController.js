const mongoose = require("mongoose");
const Request = require("../models/Request");
const User = require("../models/User");
const { createNotification } = require("../utils/notify");

// Stops special characters in the search box from breaking the search
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Finds an operator who exists and is active
async function findActiveOperator(operatorId) {
  if (!mongoose.isValidObjectId(operatorId)) return null;

  return User.findOne({
    _id: operatorId,
    role: "operator",
    isActive: { $ne: false },
  });
}

async function getAllRequests(req, res) {
  try {
    const {
      search = "",
      status = "",
      paymentStatus = "",
      sort = "newest",
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {};

    if (search) {
      const pattern = escapeRegex(search);
      filter.$or = [
        { requestNumber: { $regex: pattern, $options: "i" } },
        { "customer.name": { $regex: pattern, $options: "i" } },
      ];
    }
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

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
    res.status(500).json({ message: "Could not load requests" });
  }
}

async function getRequestById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.json({ request });
  } catch (error) {
    res.status(500).json({ message: "Could not load the request" });
  }
}

// Approve a new request and assign an operator
async function approveRequest(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (request.status !== "REQUESTED") {
      return res.status(400).json({ message: "Only new requests can be approved" });
    }

    const operator = await findActiveOperator(req.body.operatorId);
    if (!operator) {
      return res.status(400).json({ message: "Select an active operator" });
    }

    request.operatorId = String(operator._id);
    request.operatorName = operator.name;
    request.status = "APPROVED";
    request.timeline.push({
      status: "APPROVED",
      note: `Approved and assigned to ${operator.name}`,
    });
    await request.save();

    await createNotification({
      userId: request.customer.id,
      title: "Request approved",
      message: `Your request ${request.requestNumber} was approved. ${operator.name} will collect your waste.`,
      link: `/dashboard/requests/${request._id}`,
    });

    await createNotification({
      userId: operator._id,
      title: "New request assigned",
      message: `Request ${request.requestNumber} was assigned to you.`,
      link: `/operator/requests/${request._id}`,
    });

    res.json({ message: "Request approved", request });
  } catch (error) {
    res.status(500).json({ message: "Could not approve the request" });
  }
}

// Change the operator before collection starts
async function reassignOperator(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!["APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({
        message: "The operator can only be changed before collection starts",
      });
    }

    const operator = await findActiveOperator(req.body.operatorId);
    if (!operator) {
      return res.status(400).json({ message: "Select an active operator" });
    }

    if (request.operatorId === String(operator._id)) {
      return res.status(400).json({ message: "This operator is already assigned" });
    }

    const oldOperatorId = request.operatorId;

    request.operatorId = String(operator._id);
    request.operatorName = operator.name;
    request.timeline.push({
      status: request.status,
      note: `Operator changed to ${operator.name}`,
    });
    await request.save();

    if (oldOperatorId) {
      await createNotification({
        userId: oldOperatorId,
        title: "Request reassigned",
        message: `Request ${request.requestNumber} was given to another operator.`,
      });
    }

    await createNotification({
      userId: operator._id,
      title: "New request assigned",
      message: `Request ${request.requestNumber} was assigned to you.`,
      link: `/operator/requests/${request._id}`,
    });

    await createNotification({
      userId: request.customer.id,
      title: "Operator changed",
      message: `${operator.name} will now collect the waste for request ${request.requestNumber}.`,
      link: `/dashboard/requests/${request._id}`,
    });

    res.json({ message: "Operator changed", request });
  } catch (error) {
    res.status(500).json({ message: "Could not change the operator" });
  }
}

// Reject a request before collection starts
async function rejectRequest(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const reason = (req.body.reason || "").trim();
    if (reason.length < 5) {
      return res
        .status(400)
        .json({ message: "Enter a rejection reason (at least 5 characters)" });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({
        message: "A request can only be rejected before collection starts",
      });
    }

    const oldOperatorId = request.operatorId;

    request.status = "REJECTED";
    request.rejectionReason = reason;
    request.timeline.push({ status: "REJECTED", note: reason });
    await request.save();

    await createNotification({
      userId: request.customer.id,
      title: "Request rejected",
      message: `Your request ${request.requestNumber} was rejected. Reason: ${reason}`,
      link: `/dashboard/requests/${request._id}`,
    });

    if (oldOperatorId) {
      await createNotification({
        userId: oldOperatorId,
        title: "Request rejected",
        message: `Request ${request.requestNumber} was rejected by the admin.`,
      });
    }

    res.json({ message: "Request rejected", request });
  } catch (error) {
    res.status(500).json({ message: "Could not reject the request" });
  }
}
// Cancel a request before collection starts
async function cancelRequest(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid request id" });
    }

    const reason = (req.body.reason || "").trim();
    if (reason.length > 300) {
      return res.status(400).json({ message: "The reason can be at most 300 characters" });
    }

    const request = await Request.findById(req.params.id);
    if (!request) {
      return res.status(404).json({ message: "Request not found" });
    }

    if (!["REQUESTED", "APPROVED", "SCHEDULED"].includes(request.status)) {
      return res.status(400).json({
        message: "A request can only be cancelled before collection starts",
      });
    }

    const oldOperatorId = request.operatorId;

    request.status = "CANCELLED";
    request.timeline.push({
      status: "CANCELLED",
      note: reason ? `Cancelled by the admin: ${reason}` : "Cancelled by the admin",
    });
    await request.save();

    await createNotification({
      userId: request.customer.id,
      title: "Request cancelled",
      message: reason
        ? `Your request ${request.requestNumber} was cancelled by the admin. Reason: ${reason}`
        : `Your request ${request.requestNumber} was cancelled by the admin.`,
      link: `/dashboard/requests/${request._id}`,
    });

    if (oldOperatorId) {
      await createNotification({
        userId: oldOperatorId,
        title: "Request cancelled",
        message: `Request ${request.requestNumber} was cancelled by the admin.`,
      });
    }

    res.json({ message: "Request cancelled", request });
  } catch (error) {
    res.status(500).json({ message: "Could not cancel the request" });
  }
}
module.exports = {
  getAllRequests,
  getRequestById,
  approveRequest,
  reassignOperator,
  rejectRequest,
  cancelRequest,
};