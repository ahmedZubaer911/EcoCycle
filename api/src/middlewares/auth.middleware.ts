import type { RequestHandler } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { env } from "../config/env.js";
import AppError from "../utils/AppError.js";
import { ALL_USER_ROLES, type UserRole } from "../constants/roles.js";

const JWKS = createRemoteJWKSet(new URL("/api/auth/jwks", env.BETTER_AUTH_URL));

const authMiddleware: RequestHandler = async (req, _res, next) => {
  try {
    const authorization = req.headers.authorization;

    if (!authorization?.startsWith("Bearer ")) {
      throw new AppError("Authentication token is required", 401);
    }

    const token = authorization.slice(7).trim();

    if (!token) {
      throw new AppError("Authentication token is required", 401);
    }

    const { payload } = await jwtVerify(token, JWKS, {
      issuer: env.BETTER_AUTH_URL,
      audience: env.BETTER_AUTH_URL,
    });

    if (!payload.sub) {
      throw new AppError("Invalid authentication token", 401);
    }

    if (
      typeof payload.role !== "string" ||
      !ALL_USER_ROLES.includes(payload.role as UserRole)
    ) {
      throw new AppError("Invalid or missing user role", 403);
    }

    req.authUser = {
      id: payload.sub,
      role: payload.role as UserRole,
      claims: payload,
    };
    console.log("JWT user ID:", req.authUser.id);

    next();
  } catch (error) {
    if (error instanceof AppError) {
      next(error);
      return;
    }

    next(new AppError("Invalid or expired authentication token", 401));
  }
};

export default authMiddleware;
