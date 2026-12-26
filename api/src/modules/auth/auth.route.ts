import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";

const router = Router();

router.get("/me", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication verified successfully",
    data: {
      userId: req.authUser?.id,
      role: req.authUser?.role,
    },
  });
});

router.get(
  "/admin",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome, Admin!",
    });
  },
);

router.get(
  "/operator",
  authMiddleware,
  authorizeRoles(USER_ROLES.OPERATOR),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome, Operator!",
    });
  },
);

router.get(
  "/customer",
  authMiddleware,
  authorizeRoles(USER_ROLES.CUSTOMER),
  (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Welcome, Customer!",
    });
  },
);

export default router;
