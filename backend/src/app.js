import cors from "cors";
import express from "express";
import healthRoutes from "./routes/healthRoutes.js";
import { env } from "./config/env.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin: env.allowedOrigin
    })
  );
  app.use(express.json({ limit: "10mb" }));

  app.get("/", (_req, res) => {
    res.json({
      name: "HealthVault Nexus API",
      version: "1.0.0"
    });
  });

  app.use("/api", healthRoutes);

  app.use((error, _req, res, _next) => {
    console.error(error);
    res.status(500).json({
      message: error.message || "Unexpected server error."
    });
  });

  return app;
}

