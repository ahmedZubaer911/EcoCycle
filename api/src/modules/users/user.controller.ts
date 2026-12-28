import type { RequestHandler } from "express";
import { fromNodeHeaders } from "better-auth/node";
import {
  createOperatorSchema,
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
