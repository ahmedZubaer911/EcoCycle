import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";

import { auth } from "../../config/auth.js";
import AppError from "../../utils/AppError.js";

import {
  createCollectionRequest,
  getCustomerDashboardStats,
} from "./collection-request.service.js";

import { createCollectionRequestSchema } from "./collection-request.validation.js";

export const createCollectionRequestController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validation = createCollectionRequestSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues.map((issue) => issue.message).join(", "),
        400,
      );
    }

    // Get the authenticated user's actual profile from Better Auth.
    const session = await auth.api.getSession({
      headers: fromNodeHeaders(req.headers),
    });

    if (!session) {
      throw new AppError("Authentication required.", 401);
    }

    const user = session.user as typeof session.user & {
      phoneNumber?: string;
    };

    if (!user.phoneNumber) {
      throw new AppError(
        "Please add your phone number to your profile before requesting a pickup.",
        400,
      );
    }

    const collectionRequest = await createCollectionRequest(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        phoneNumber: user.phoneNumber,
      },
      validation.data,
    );

    res.status(201).json({
      success: true,
      message: "Collection request created successfully.",
      data: collectionRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerDashboardStatsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const customerId = req.authUser?.id;

    if (!customerId) {
      throw new AppError("Authentication required.", 401);
    }

    const dashboardStats = await getCustomerDashboardStats(customerId);

    res.status(200).json({
      success: true,
      message: "Customer dashboard statistics retrieved successfully.",
      data: dashboardStats,
    });
  } catch (error) {
    next(error);
  }
};
