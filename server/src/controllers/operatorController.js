const mongoose = require("mongoose");
const User = require("../models/User");
const Request = require("../models/Request");

// Later we will check the collection requests here.
// For now no request is assigned to an operator, so we always return false.
async function hasCollectionRecords(operatorId) {
  const used = await Request.exists({ operatorId: String(operatorId) });
  return Boolean(used);
}

async function getOperators(req, res) {
  try {
    const { search = "", status = "", page = 1, limit = 10 } = req.query;

    const filter = { role: "operator" };
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];
    }
    if (status === "active") filter.isActive = { $ne: false };
    if (status === "inactive") filter.isActive = false;

    const pageNumber = Math.max(Number(page), 1);
    const pageSize = Math.max(Number(limit), 1);

    const total = await User.countDocuments(filter);
    const operators = await User.find(filter)
      .select("name email phone image isActive createdAt")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.json({
      operators,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load operators" });
  }
}

async function getOperatorById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid operator id" });
    }

    const operator = await User.findOne({ _id: req.params.id, role: "operator" }).select(
      "name email phone image isActive createdAt"
    );
    if (!operator) {
      return res.status(404).json({ message: "Operator not found" });
    }

    res.json({ operator });
  } catch (error) {
    res.status(500).json({ message: "Could not load operator" });
  }
}

async function updateOperator(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid operator id" });
    }

    const { name, phone } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name is required" });
    }
    if (!phone || !/^[0-9+\-\s]{8,15}$/.test(phone)) {
      return res.status(400).json({ message: "Enter a valid phone number" });
    }

    const operator = await User.findOneAndUpdate(
      { _id: req.params.id, role: "operator" },
      { $set: { name: name.trim(), phone: phone.trim() } },
      { new: true }
    ).select("name email phone image isActive");

    if (!operator) {
      return res.status(404).json({ message: "Operator not found" });
    }

    res.json({ message: "Operator updated", operator });
  } catch (error) {
    res.status(500).json({ message: "Could not update operator" });
  }
}

async function setOperatorStatus(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid operator id" });
    }

    if (typeof req.body.isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be true or false" });
    }

    const operator = await User.findOneAndUpdate(
      { _id: req.params.id, role: "operator" },
      { $set: { isActive: req.body.isActive } },
      { new: true }
    ).select("name email phone image isActive");

    if (!operator) {
      return res.status(404).json({ message: "Operator not found" });
    }

    const word = operator.isActive ? "activated" : "deactivated";
    res.json({ message: `Operator ${word}`, operator });
  } catch (error) {
    res.status(500).json({ message: "Could not change operator status" });
  }
}

// Operators without records are deleted. The others are only deactivated.
async function deleteOperator(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid operator id" });
    }

    const operator = await User.findOne({ _id: req.params.id, role: "operator" });
    if (!operator) {
      return res.status(404).json({ message: "Operator not found" });
    }

    if (await hasCollectionRecords(operator._id)) {
      operator.isActive = false;
      await operator.save();
      return res.json({
        message: "This operator has collection records, so the account was deactivated instead",
        deactivated: true,
      });
    }

    // Better Auth keeps the password and login sessions in other collections
    const idAsObject = operator._id;
    const idAsText = String(operator._id);
    const db = mongoose.connection;

    await db.collection("account").deleteMany({ userId: { $in: [idAsObject, idAsText] } });
    await db.collection("session").deleteMany({ userId: { $in: [idAsObject, idAsText] } });
    await operator.deleteOne();

    res.json({ message: "Operator deleted", deactivated: false });
  } catch (error) {
    res.status(500).json({ message: "Could not delete operator" });
  }
}

module.exports = {
  getOperators,
  getOperatorById,
  updateOperator,
  setOperatorStatus,
  deleteOperator,
};