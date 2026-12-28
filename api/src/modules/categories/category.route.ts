import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

import {
  createCategoryController,
  getActiveCategoriesController,
  getAllCategoriesController,
  getCategoryByIdController,
  getActiveCategoryByIdController,
  updateCategoryController,
  deactivateCategoryController,
  deleteCategoryController,
} from "./category.controller.js";

const router = Router();

// Public routes
router.get("/", getActiveCategoriesController);
router.get("/:id", getActiveCategoryByIdController);

// Admin-only routes
router.post(
  "/",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  createCategoryController,
);

router.get(
  "/all",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  getAllCategoriesController,
);

router.get(
  "/admin/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  getCategoryByIdController,
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  updateCategoryController,
);

router.patch(
  "/:id/deactivate",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  deactivateCategoryController,
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  deleteCategoryController,
);

export default router;
