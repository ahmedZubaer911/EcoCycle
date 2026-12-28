import mongoose from "mongoose";
import Category from "./category.model.js";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./category.validation.js";
import AppError from "../../utils/AppError.js";
import CollectionRequest from "../collection-requests/collection-request.model.js";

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

// Permanently delete a category if it has no collection request history
const deleteCategory = async (id: string) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError("Invalid category ID", 400);
  }

  const category = await Category.findById(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  const isUsed = await CollectionRequest.exists({
    "categories.categoryId": id,
  });

  if (isUsed) {
    throw new AppError(
      "This category is already used in collection requests. Deactivate it instead.",
      409,
    );
  }

  await Category.findByIdAndDelete(id);

  return { message: "Category deleted successfully" };
};

const categoryService = {
  createCategory,
  getActiveCategories,
  getAllCategories,
  getCategoryById,
  getActiveCategoryById,
  updateCategory,
  deactivateCategory,
  deleteCategory,
};

export default categoryService;
