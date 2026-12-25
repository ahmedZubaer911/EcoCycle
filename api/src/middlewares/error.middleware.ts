import type { ErrorRequestHandler } from "express";
import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";

const errorHandler: ErrorRequestHandler = (
  error: unknown,
  _req,
  res,
  _next,
) => {
  const isAppError = error instanceof AppError;

  const statusCode = isAppError ? error.statusCode : 500;

  const message =
    isAppError || env.NODE_ENV === "development"
      ? error instanceof Error
        ? error.message
        : "An unexpected error occurred"
      : "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    ...(env.NODE_ENV === "development" &&
      error instanceof Error && {
        stack: error.stack,
      }),
  });
};

export default errorHandler;
