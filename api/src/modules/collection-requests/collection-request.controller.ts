import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";

import { auth } from "../../config/auth.js";
import AppError from "../../utils/AppError.js";

import {
  createCollectionRequest,
  getCustomerDashboardStats,
  getAllCollectionRequests,
  approveCollectionRequest,
  rejectCollectionRequest,
  reassignCollectionRequest,
  getActiveOperators,
} from "./collection-request.service.js";

import { createCollectionRequestSchema } from "./collection-request.validation.js";

// CUSTOMER: Create a collection request.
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
        "Please add your phone number before creating a collection request.",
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

// CUSTOMER: Get dashboard statistics.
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

// ADMIN: Get all collection requests with search and filters.
export const getAllCollectionRequestsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;

    const status =
      typeof req.query.status === "string" ? req.query.status : undefined;

    const paymentStatus =
      typeof req.query.paymentStatus === "string"
        ? req.query.paymentStatus
        : undefined;

    const requests = await getAllCollectionRequests({
      search,
      status,
      paymentStatus,
    });

    res.status(200).json({
      success: true,
      message: "Collection requests retrieved successfully.",
      results: requests.length,
      data: requests,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Approve a request and assign an Operator.
export const approveCollectionRequestController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { operatorId } = req.body;

    if (typeof operatorId !== "string" || !operatorId.trim()) {
      throw new AppError("A valid Operator ID is required.", 400);
    }

    const request = await approveCollectionRequest(
      String(req.params.id),
      operatorId,
    );

    res.status(200).json({
      success: true,
      message: "Collection request approved and Operator assigned.",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Reject a request with a reason.
export const rejectCollectionRequestController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { reason } = req.body;

    if (typeof reason !== "string" || !reason.trim()) {
      throw new AppError("A rejection reason is required.", 400);
    }

    const request = await rejectCollectionRequest(
      String(req.params.id),
      reason,
    );

    res.status(200).json({
      success: true,
      message: "Collection request rejected successfully.",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Reassign an Operator before collection starts.
export const reassignCollectionRequestController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { operatorId } = req.body;

    if (typeof operatorId !== "string" || !operatorId.trim()) {
      throw new AppError("A valid Operator ID is required.", 400);
    }

    const request = await reassignCollectionRequest(
      String(req.params.id),
      operatorId,
    );

    res.status(200).json({
      success: true,
      message: "Operator reassigned successfully.",
      data: request,
    });
  } catch (error) {
    next(error);
  }
};

// ADMIN: Get active Operators for request assignment.
export const getActiveOperatorsController: RequestHandler = async (
  _req,
  res,
  next,
) => {
  try {
    const operators = await getActiveOperators();

    res.status(200).json({
      success: true,
      message: "Active Operators retrieved successfully.",
      results: operators.length,
      data: operators,
    });
  } catch (error) {
    next(error);
  }
};
