import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";

import { USER_ROLES } from "../../constants/roles.js";

import {
  createCollectionRequestController,
  getCustomerDashboardStatsController,
} from "./collection-request.controller.js";

const router = Router();

// Customer dashboard statistics
router.get(
  "/customer/dashboard",
  authMiddleware,
  authorizeRoles(USER_ROLES.CUSTOMER),
  getCustomerDashboardStatsController,
);

// Create a new collection request
router.post(
  "/",
  authMiddleware,
  authorizeRoles(USER_ROLES.CUSTOMER),
  createCollectionRequestController,
);

export default router;
