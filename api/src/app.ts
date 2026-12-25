import express from "express";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";

import { env } from "./config/env.js";
import { auth } from "./config/auth.js";
import AppError from "./utils/AppError.js";
import errorHandler from "./middlewares/error.middleware.js";
import routes from "./routes/index.js";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

// Better Auth handler — must come before express.json()
app.all("/api/auth/*splat", toNodeHandler(auth));

// Parse JSON for other API routes
app.use(express.json());

// Root endpoint
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EcoCycle API!",
  });
});

// Application routes
app.use("/api", routes);

// Handle unknown routes
app.use((_req, _res, next) => {
  next(new AppError("API route not found", 404));
});

// Centralized error handler
app.use(errorHandler);

export default app;
