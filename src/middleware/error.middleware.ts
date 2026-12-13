
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import AppError from "../utils/AppError.js";

const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const statusCode =
    err instanceof AppError ? err.statusCode : 500;

  const message =
    err instanceof AppError
      ? err.message
      : "Internal Server Error";

  if (!(err instanceof AppError)) {
    console.error(err);
  }

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default globalErrorHandler;
