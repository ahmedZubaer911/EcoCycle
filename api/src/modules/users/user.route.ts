import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";
import {
  assignOperatorServiceAreasController,
  createOperatorController,
  deleteOperatorController,
  getMyProfileController,
  getOperatorDetailsController,
  getOperatorsController,
  updateMyProfileController,
  updateOperatorController,
  updateOperatorStatusController,
} from "./user.controller.js";

const router = Router();

router.get("/me", authMiddleware, getMyProfileController);
router.patch("/me", authMiddleware, updateMyProfileController);

router.get(
  "/operators",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  getOperatorsController,
);

router.get(
  "/operators/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  getOperatorDetailsController,
);

router.post(
  "/operators",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  createOperatorController,
);

router.patch(
  "/operators/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  updateOperatorController,
);

router.patch(
  "/operators/:id/status",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  updateOperatorStatusController,
);

router.patch(
  "/operators/:id/service-areas",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  assignOperatorServiceAreasController,
);

router.delete(
  "/operators/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  deleteOperatorController,
);

export default router;
