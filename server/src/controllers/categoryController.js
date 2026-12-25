const mongoose = require("mongoose");
const Category = require("../models/Category");
const Request = require("../models/Request");

// Checks the data sent by the admin and returns a list of error messages
function validateCategory(data) {
  const errors = [];

  if (!data.name || !data.name.trim()) errors.push("Name is required");
  if (!data.description || !data.description.trim()) errors.push("Description is required");
  if (!data.image) errors.push("Category image is required");

  const price = Number(data.pricePerKg);
  if (data.pricePerKg === undefined || Number.isNaN(price) || price < 0) {
    errors.push("Price per kg must be a number that is 0 or more");
  }

  return errors;
}

// Later we will check the collection requests here.
// For now no request uses a category, so we always return false.
async function isCategoryUsed(categoryId) {
  const used = await Request.exists({ "items.category": categoryId });
  return Boolean(used);
}

// Public: only active categories
async function getActiveCategories(req, res) {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    res.status(500).json({ message: "Could not load categories" });
  }
}

// Admin: all categories with search, status filter and pagination
async function getAllCategories(req, res) {
  try {
    const { search = "", status = "", page = 1, limit = 10 } = req.query;

    const filter = {};
    if (search) filter.name = { $regex: search, $options: "i" };
    if (status === "active") filter.isActive = true;
    if (status === "inactive") filter.isActive = false;

    const pageNumber = Math.max(Number(page), 1);
    const pageSize = Math.max(Number(limit), 1);

    const total = await Category.countDocuments(filter);
    const categories = await Category.find(filter)
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    res.json({
      categories,
      total,
      page: pageNumber,
      totalPages: Math.ceil(total / pageSize),
    });
  } catch (error) {
    res.status(500).json({ message: "Could not load categories" });
  }
}

// Public: one active category
async function getCategoryById(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid category id" });
    }

    const category = await Category.findOne({ _id: req.params.id, isActive: true });
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json({ category });
  } catch (error) {
    res.status(500).json({ message: "Could not load category" });
  }
}

async function createCategory(req, res) {
  try {
    const errors = validateCategory(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const name = req.body.name.trim();

    const alreadyExists = await Category.findOne({ name: { $regex: `^${name}$`, $options: "i" } });
    if (alreadyExists) {
      return res.status(409).json({ message: "A category with this name already exists" });
    }

    const category = await Category.create({
      name,
      description: req.body.description,
      image: req.body.image,
      imagePublicId: req.body.imagePublicId,
      pricePerKg: Number(req.body.pricePerKg),
      acceptedExamples: req.body.acceptedExamples,
      isActive: req.body.isActive,
    });

    res.status(201).json({ message: "Category created", category });
  } catch (error) {
    res.status(500).json({ message: "Could not create category" });
  }
}

async function updateCategory(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid category id" });
    }

    const errors = validateCategory(req.body);
    if (errors.length > 0) {
      return res.status(400).json({ message: errors[0], errors });
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    category.name = req.body.name.trim();
    category.description = req.body.description;
    category.image = req.body.image;
    category.imagePublicId = req.body.imagePublicId;
    category.pricePerKg = Number(req.body.pricePerKg);
    category.acceptedExamples = req.body.acceptedExamples || [];
    category.isActive = req.body.isActive;

    await category.save();

    res.json({ message: "Category updated", category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "A category with this name already exists" });
    }
    res.status(500).json({ message: "Could not update category" });
  }
}

// Unused categories are deleted. Used ones are only deactivated.
async function deleteCategory(req, res) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid category id" });
    }

    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    if (await isCategoryUsed(category._id)) {
      category.isActive = false;
      await category.save();
      return res.json({
        message: "This category is used in collection requests, so it was deactivated instead",
        deactivated: true,
      });
    }

    await category.deleteOne();
    res.json({ message: "Category deleted", deactivated: false });
  } catch (error) {
    res.status(500).json({ message: "Could not delete category" });
  }
}

module.exports = {
  getActiveCategories,
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};