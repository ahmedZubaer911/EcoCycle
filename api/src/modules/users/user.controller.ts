import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import {
  assignOperatorServiceAreasSchema,
  createOperatorSchema,
  updateOperatorSchema,
  updateProfileSchema,
} from "./user.validation.js";
import userService from "./user.service.js";
import AppError from "../../utils/AppError.js";

export const createOperatorController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validation = createOperatorSchema.safeParse(req.body);

    if (!validation.success) {
      next(
        new AppError(
          validation.error.issues.map((issue) => issue.message).join(", "),
          400,
        ),
      );
      return;
    }

    const headers = fromNodeHeaders(req.headers);

    const operator = await userService.createOperator(validation.data, headers);

    res.status(201).json({
      success: true,
      message: "Operator account created successfully",
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyProfileController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const headers = fromNodeHeaders(req.headers);

    const user = await userService.getMyProfile(headers);

    if (!user) {
      next(new AppError("Authentication required", 401));
      return;
    }

    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateMyProfileController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validation = updateProfileSchema.safeParse(req.body);

    if (!validation.success) {
      next(
        new AppError(
          validation.error.issues.map((issue) => issue.message).join(", "),
          400,
        ),
      );
      return;
    }

    const headers = fromNodeHeaders(req.headers);

    const updatedProfile = await userService.updateMyProfile(
      validation.data,
      headers,
    );

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: updatedProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const getOperatorsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : "";

    const statusParam =
      typeof req.query.status === "string" ? req.query.status : "ALL";

    const allowedStatuses = ["ALL", "ACTIVE", "INACTIVE"] as const;

    if (
      !allowedStatuses.includes(statusParam as (typeof allowedStatuses)[number])
    ) {
      throw new AppError("Invalid Operator status filter.", 400);
    }

    const operators = await userService.getOperators(
      search,
      statusParam as (typeof allowedStatuses)[number],
    );

    res.status(200).json({
      success: true,
      message: "Operators retrieved successfully.",
      results: operators.length,
      data: operators,
    });
  } catch (error) {
    next(error);
  }
};

export const getOperatorDetailsController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const operator = await userService.getOperatorDetails(
      String(req.params.id),
    );

    res.status(200).json({
      success: true,
      message: "Operator details retrieved successfully.",
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOperatorStatusController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      throw new AppError("isActive must be a boolean value.", 400);
    }

    const operator = await userService.updateOperatorStatus(
      String(req.params.id),
      isActive,
    );

    res.status(200).json({
      success: true,
      message: `Operator ${isActive ? "activated" : "deactivated"} successfully.`,
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};

export const assignOperatorServiceAreasController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const validation = assignOperatorServiceAreasSchema.safeParse(req.body);

    if (!validation.success) {
      throw new AppError(
        validation.error.issues.map((issue) => issue.message).join(", "),
        400,
      );
    }

    const operator = await userService.assignOperatorServiceAreas(
      String(req.params.id),
      validation.data,
    );

    res.status(200).json({
      success: true,
      message: "Operator service areas updated successfully.",
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteOperatorController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const operator = await userService.deleteOperator(String(req.params.id));

    res.status(200).json({
      success: true,
      message: "Operator deleted successfully.",
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOperatorController: RequestHandler = async (
  req,
  res,
  next,
) => {
  try {
    const input = updateOperatorSchema.parse(req.body);

    const operator = await userService.updateOperator(
      String(req.params.id),
      input,
    );

    res.status(200).json({
      success: true,
      message: "Operator updated successfully.",
      data: operator,
    });
  } catch (error) {
    next(error);
  }
};
