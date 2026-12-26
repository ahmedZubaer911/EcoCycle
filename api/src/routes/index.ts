import { Router } from "express";
import healthRoute from "../modules/health/health.route.js";
import authRoute from "../modules/auth/auth.route.js";
import userRoute from "../modules/users/user.route.js";

const router = Router();

router.use("/health", healthRoute);
router.use("/account", authRoute);
router.use("/users", userRoute);

export default router;