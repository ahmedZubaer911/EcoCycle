import { Router } from "express";
import healthRoute from "../modules/health/health.route.js";
import authRoute from "../modules/auth/auth.route.js";
import userRoute from "../modules/users/user.route.js";
import categoryRoute from "../modules/categories/category.route.js";
import serviceAreaRoute from "../modules/service-areas/service-area.route.js";
import collectionRequestRoute from "../modules/collection-requests/collection-request.route.js";
import adminRoute from "../modules/admin/admin.route.js";
import uploadRoutes from "../modules/uploads/upload.route.js";

const router = Router();

router.use("/health", healthRoute);
router.use("/account", authRoute);
router.use("/users", userRoute);
router.use("/categories", categoryRoute);
router.use("/service-areas", serviceAreaRoute);
router.use("/collection-requests", collectionRequestRoute);
router.use("/admin", adminRoute);
router.use("/uploads", uploadRoutes);

export default router;
