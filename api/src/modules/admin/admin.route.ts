import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

import { getAdminDashboardStatsController } from "./admin.controller.js";

const router = Router();

// Admin dashboard analytics
router.get(
  "/dashboard",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  getAdminDashboardStatsController,
);

export default router;
