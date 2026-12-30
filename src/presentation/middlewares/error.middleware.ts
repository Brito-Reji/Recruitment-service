import type { ErrorRequestHandler } from "express";
import { logger } from "../../infrastructure/logging/logger.ts";
import { ApiResponse } from "../../shared/responses/api-response.ts";

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error?.status >= 400 && error.status < 500) {
    res.status(error.status).json(ApiResponse.error("Invalid request", "INVALID_REQUEST"));
    return;
  }
  logger.error({ method: req.method }, "Unhandled request error");
  res.status(500).json(ApiResponse.error("Internal server error", "INTERNAL_ERROR"));
};
