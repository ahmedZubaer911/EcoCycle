import type { RequestHandler } from "express";
import { getAdminDashboardStats } from "./admin.service.js";

export const getAdminDashboardStatsController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const data = await getAdminDashboardStats();

    res.status(200).json({
      success: true,
      message: "Admin dashboard statistics retrieved successfully.",
      data,
    });
  } catch (error) {
    next(error);
  }
};
