import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import authorizeRoles from "../../middlewares/role.middleware.js";
import { USER_ROLES } from "../../constants/roles.js";
import serviceAreaController from "./service-area.controller.js";

const router = Router();

// Public: customers can see active service areas.
router.get("/", serviceAreaController.getActiveServiceAreasController);

// Admin: manage service areas.
router.get(
  "/all",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  serviceAreaController.getAllServiceAreasController,
);

router.get(
  "/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  serviceAreaController.getServiceAreaByIdController,
);

router.post(
  "/",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  serviceAreaController.createServiceAreaController,
);

router.patch(
  "/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  serviceAreaController.updateServiceAreaController,
);

router.patch(
  "/:id/deactivate",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  serviceAreaController.deactivateServiceAreaController,
);

router.delete(
  "/:id",
  authMiddleware,
  authorizeRoles(USER_ROLES.ADMIN),
  serviceAreaController.deleteServiceAreaController,
);

export default router;
