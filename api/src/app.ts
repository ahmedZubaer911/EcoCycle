import express from "express";
import cors from "cors";
import AppError from "./utils/AppError.js";
import errorHandler from "./middlewares/error.middleware.js";
import { env } from "./config/env.js";

const app = express();

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  }),
);

app.use(express.json());

app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EcoCycle API!",
  });
});

// Handle unknown routes
app.use((_req, _res, next) => {
  next(new AppError("API route not found", 404));
});

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;
