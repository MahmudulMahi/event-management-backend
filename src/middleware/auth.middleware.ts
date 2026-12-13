
import type {
  Request,
  Response,
  NextFunction,
} from "express";

import jwt, { type JwtPayload } from "jsonwebtoken";

import AppError from "../utils/AppError.js";

import type { UserRole } from "../types/index.js";

const auth = (...requiredRoles: UserRole[]) => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    const authorization = req.headers.authorization;

    if (!authorization) {
      throw new AppError(401, "You are not authorized");
    }

    // Support Bearer token and raw token
    const token = authorization.startsWith("Bearer ")
      ? authorization.slice(7).trim()
      : authorization.trim();

    if (!token) {
      throw new AppError(401, "You are not authorized");
    }

    const secret = process.env.JWT_SECRET;

    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    try {
      const decoded = jwt.verify(token, secret);

      if (
        typeof decoded === "string" ||
        typeof decoded.id !== "number" ||
        (decoded.role !== "attendee" &&
          decoded.role !== "organizer")
      ) {
        throw new AppError(401, "Invalid token");
      }

      const payload = decoded as JwtPayload & {
        id: number;
        role: UserRole;
      };

      req.user = {
        id: payload.id,
        role: payload.role,
      };

      // Role authorization
      if (
        requiredRoles.length > 0 &&
        !requiredRoles.includes(payload.role)
      ) {
        throw new AppError(403, "You do not have permission");
      }

      next();
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError(401, "Invalid or expired token");
    }
  };
};

export default auth;
