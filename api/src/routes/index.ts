import { Router } from "express";
import healthRoute from "../modules/health/health.route.js";
import authRoute from "../modules/auth/auth.route.js";
import userRoute from "../modules/users/user.route.js";
import categoryRoute from "../modules/categories/category.route.js";

const router = Router();

router.use("/health", healthRoute);
router.use("/account", authRoute);
router.use("/users", userRoute);
router.use("/categories", categoryRoute);

export default router;