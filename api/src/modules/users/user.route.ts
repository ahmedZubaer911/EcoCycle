import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";
import {
  createOperatorController,
  getMyProfileController,
  updateMyProfileController,
} from "./user.controller.js";

const router = Router();

router.get("/me", authMiddleware, getMyProfileController);
router.patch("/me", authMiddleware, updateMyProfileController);

router.post(
  "/operators",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  createOperatorController,
);

export default router;
