import express from "express";
import { errorHandler } from "./presentation/middlewares/error.middleware.ts";
import { ApiResponse } from "./shared/responses/api-response.ts";

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(express.json({ limit: "100kb" }));
  app.use((_req, res) => {
    res.status(404).json(ApiResponse.error("Route not found", "ROUTE_NOT_FOUND"));
  });
  app.use(errorHandler);
  return app;
}
