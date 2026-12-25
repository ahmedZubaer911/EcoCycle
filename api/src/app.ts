import express from "express";
import cors from "cors";

const app = express();

// Middlewares
app.use(
  cors({
    origin: "http://localhost:8000",
    credentials: true,
  }),
);

app.use(express.json());

// Test route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "EcoCycle Backend is working!",
  });
});

export default app;
