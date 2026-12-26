import type { RequestHandler } from "express";
import type { UserRole } from "../constants/roles.js";
import AppError from "../utils/AppError.js";

const authorizeRoles = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.authUser) {
      next(new AppError("Authentication is required", 401));
      return;
    }

    if (!allowedRoles.includes(req.authUser.role)) {
      next(new AppError("You are not authorized to access this resource", 403));
      return;
    }

    next();
  };
};

export default authorizeRoles;
