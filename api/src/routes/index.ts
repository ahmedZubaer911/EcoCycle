import { Router } from "express";
import healthRoute from "../modules/health/health.route.js";
import authRoute from "../modules/auth/auth.route.js";

const router = Router();

router.use("/health", healthRoute);
router.use("/account", authRoute);

export default router;