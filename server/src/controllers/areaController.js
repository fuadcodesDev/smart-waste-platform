const mongoose = require("mongoose");
const Area = require("../models/Area");
const Request = require("../models/Request");
function validateArea(data) {
  if (!data.name || !data.name.trim()) return "Area name is required";
  if (!data.city || !data.city.trim()) return "City or district is required";
  return null;
}

// Later we will check the collection requests here.
// For now no request uses an area, so we always return false.
async function isAreaUsed(areaId) {
  const used = await Request.exists({ area: areaId });
  return Boolean(used);
}

// Public: only active areas (the customer request form uses this)
async function getActiveAreas(req, res) {
  try {
    const areas = await Area.find({ isActive: true }).sort({ city: 1, name: 1 });
    res.json({ areas });
  } catch (error) {
    res.status(500).json({ message: "Could not load areas" });
  }
}

// Admin: all areas with search, status filter and pagination
async function getAllAreas(req, res) {
  try {
    const { search = "", status = "", page = 1, limit = 10 } = req.query;

    const filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { city: { $regex: search, $options: "i" } },
      ];
    }
    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    const pageNumber = Math.max(Number(page), 1);
    const pageSize = Math.max(Number(limit), 1);

    const total = await Area.countDocuments(filter);
    const areas = await Area.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.json({
      areas,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load areas" });
  }
}

async function createArea(req, res) {
  try {
    const error = validateArea(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const name = req.body.name.trim();
    const city = req.body.city.trim();

    // The same area name is fine in different cities
    const alreadyExists = await Area.findOne({
      name: { $regex: `^${name}$`, $options: "i" },
      city: { $regex: `^${city}$`, $options: "i" },
    });
    if (alreadyExists) {
      return res.status(409).json({ message: "This area already exists in that city" });
    }

    const area = await Area.create({
      name,
      city,
      description: req.body.description,
      isActive: req.body.isActive,
    });

    res.status(201).json({ message: "Area created", area });
  } catch (error) {
    res.status(500).json({ message: "Could not create area" });
  }
}

async function updateArea(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid area id" });
    }

    const error = validateArea(req.body);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const area = await Area.findById(req.params.id);
    if (!area) {
      return res.status(404).json({ message: "Area not found" });
    }

    area.name = req.body.name.trim();
    area.city = req.body.city.trim();
    area.description = req.body.description || "";
    area.isActive = req.body.isActive;

    await area.save();

    res.json({ message: "Area updated", area });
  } catch (error) {
    res.status(500).json({ message: "Could not update area" });
  }
}

async function setAreaStatus(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid area id" });
    }

    if (typeof req.body.isActive !== "boolean") {
      return res.status(400).json({ message: "isActive must be true or false" });
    }

    const area = await Area.findByIdAndUpdate(
      req.params.id,
      { isActive: req.body.isActive },
      { new: true }
    );
    if (!area) {
      return res.status(404).json({ message: "Area not found" });
    }

    const word = area.isActive ? "activated" : "deactivated";
    res.json({ message: `Area ${word}`, area });
  } catch (error) {
    res.status(500).json({ message: "Could not change area status" });
  }
}

// Only unused areas can be deleted
async function deleteArea(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid area id" });
    }

    const area = await Area.findById(req.params.id);
    if (!area) {
      return res.status(404).json({ message: "Area not found" });
    }

    if (await isAreaUsed(area._id)) {
      return res.status(409).json({
        message: "This area is used in collection requests. Deactivate it instead.",
      });
    }

    await area.deleteOne();
    res.json({ message: "Area deleted" });
  } catch (error) {
    res.status(500).json({ message: "Could not delete area" });
  }
}

module.exports = {
  getActiveAreas,
  getAllAreas,
  createArea,
  updateArea,
  setAreaStatus,
  deleteArea,
};