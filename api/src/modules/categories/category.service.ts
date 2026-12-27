import mongoose from "mongoose";
import Category from "./category.model.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./category.validation.js";
import AppError from "../../utils/AppError.js";

// Create a new category
const createCategory = async (data: CreateCategoryInput) => {
  const category = await Category.create(data);

  return category;
};

// Get all active categories (public)
const getActiveCategories = async () => {
  const categories = await Category.find({ isActive: true }).sort({
    createdAt: -1,
  });

  return categories;
};

// Get all categories (admin)
const getAllCategories = async () => {
  const categories = await Category.find().sort({ createdAt: -1 });

  return categories;
};

// Get a category by ID (admin)
const getCategoryById = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid category ID", 400);
  }

  const category = await Category.findById(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
};

// Get an active category by ID (public)
const getActiveCategoryById = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid category ID", 400);
  }

  const category = await Category.findOne({
    _id: id,
    isActive: true,
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
};

// Update a category
const updateCategory = async (id: string, data: UpdateCategoryInput) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid category ID", 400);
  }

  const category = await Category.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
};

// Deactivate a category
const deactivateCategory = async (id: string) => {
  return updateCategory(id, { isActive: false });
};

const categoryService = {
  createCategory,
  getActiveCategories,
  getAllCategories,
  getCategoryById,
  getActiveCategoryById,
  updateCategory,
  deactivateCategory,
};

export default categoryService;
