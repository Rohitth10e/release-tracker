import { Request, Response, NextFunction } from "express";
import { ApiError } from "../types";

/**
 * Global error handling middleware
 * Catches all errors and returns consistent JSON response
 */
export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error("Error:", err);

  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      error: {
        message: err.message,
        statusCode: err.statusCode,
        ...(err.details && { details: err.details }),
      },
    });
  }

  // Handle unexpected errors
  return res.status(500).json({
    error: {
      message: "Internal Server Error",
      statusCode: 500,
      ...(process.env.NODE_ENV === "development" && { debug: err.message }),
    },
  });
};

/**
 * Async route wrapper to catch errors without try/catch
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<any>) =>
  (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
