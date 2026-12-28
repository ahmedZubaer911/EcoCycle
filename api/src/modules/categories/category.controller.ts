import type { RequestHandler } from "express";
import categoryService from "./category.service.js";
import {
  createCategorySchema,
  updateCategorySchema,
} from "./category.validation.js";
import AppError from "../../utils/AppError.js";

// Create category (Admin)
export const createCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validation = createCategorySchema.safeParse(req.body);

    if (!validation.success) {
      next(
        new AppError(
          validation.error.issues.map((issue) => issue.message).join(", "),
          400,
        ),
      );
      return;
    }

    const category = await categoryService.createCategory(validation.data);

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Get active categories (Public)
export const getActiveCategoriesController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const categories = await categoryService.getActiveCategories();

    res.status(200).json({
      success: true,
      message: "Active categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// Get all categories (Admin)
export const getAllCategoriesController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const categories = await categoryService.getAllCategories();

    res.status(200).json({
      success: true,
      message: "Categories fetched successfully",
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

// Get category by ID (Admin)
export const getCategoryByIdController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      next(new AppError("Invalid category ID", 400));
      return;
    }

    const category = await categoryService.getCategoryById(id);

    res.status(200).json({
      success: true,
      message: "Category fetched successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Get active category by ID (Public)
export const getActiveCategoryByIdController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      next(new AppError("Invalid category ID", 400));
      return;
    }

    const category = await categoryService.getActiveCategoryById(id);

    res.status(200).json({
      success: true,
      message: "Category fetched successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Update category (Admin)
export const updateCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validation = updateCategorySchema.safeParse(req.body);

    if (!validation.success) {
      next(
        new AppError(
          validation.error.issues.map((issue) => issue.message).join(", "),
          400,
        ),
      );
      return;
    }

    const id = req.params.id;

    if (typeof id !== "string") {
      next(new AppError("Invalid category ID", 400));
      return;
    }

    const category = await categoryService.updateCategory(id, validation.data);

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Deactivate category (Admin)
export const deactivateCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      next(new AppError("Invalid category ID", 400));
      return;
    }

    const category = await categoryService.deactivateCategory(id);

    res.status(200).json({
      success: true,
      message: "Category deactivated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// Delete category (Admin)
export const deleteCategoryController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const id = req.params.id;

    if (typeof id !== "string") {
      throw new AppError("Invalid category ID", 400);
    }

    const result = await categoryService.deleteCategory(id);

    res.status(200).json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    next(error);
  }
};
