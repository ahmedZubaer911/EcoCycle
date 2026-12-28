import { Router } from "express";

import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

import {
  createCollectionRequestController,
  getCustomerDashboardStatsController,
  getAllCollectionRequestsController,
  approveCollectionRequestController,
  rejectCollectionRequestController,
  reassignCollectionRequestController,
  getActiveOperatorsController,
} from "./collection-request.controller.js";

const router = Router();

// CUSTOMER ROUTES
router.get(
  "/customer/dashboard",
  authMiddleware,
  authorizeRoles(USER_ROLES.CUSTOMER),
  getCustomerDashboardStatsController,
);

router.post(
  "/",
  authMiddleware,
  authorizeRoles(USER_ROLES.CUSTOMER),
  createCollectionRequestController,
);

// ADMIN ROUTES
router.get(
  "/",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  getAllCollectionRequestsController,
);

router.patch(
  "/:id/approve",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  approveCollectionRequestController,
);

router.patch(
  "/:id/reject",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  rejectCollectionRequestController,
);

router.patch(
  "/:id/reassign",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  reassignCollectionRequestController,
);

router.get(
  "/admin/operators",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  getActiveOperatorsController,
);

export default router;
