
import type { Request, Response } from "express";

import { authService } from "./auth.service.js";
import AppError from "../../utils/AppError.js";

import type {
  ISignupPayload,
  ILoginPayload,
} from "./auth.interface.js";

const isValidEmail = (email: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Signup
const signup = async (req: Request, res: Response) => {
  const body: unknown = req.body;

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    throw new AppError(400, "Validation Error");
  }

  const { name, email, password, role } =
    body as ISignupPayload;

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof email !== "string" ||
    !isValidEmail(email) ||
    typeof password !== "string" ||
    !password
  ) {
    throw new AppError(400, "Validation Error");
  }

  if (
    role !== undefined &&
    role !== "attendee" &&
    role !== "organizer"
  ) {
    throw new AppError(400, "Validation Error");
  }

const result = await authService.signup({
  name: name.trim(),
  email: email.trim().toLowerCase(),
  password,
  ...(role !== undefined ? { role } : {}),
});

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
};

// Login
const login = async (req: Request, res: Response) => {
  const body: unknown = req.body;

  if (
    typeof body !== "object" ||
    body === null ||
    Array.isArray(body)
  ) {
    throw new AppError(400, "Validation Error");
  }

  const { email, password } = body as ILoginPayload;

  if (
    typeof email !== "string" ||
    !isValidEmail(email) ||
    typeof password !== "string" ||
    !password
  ) {
    throw new AppError(400, "Validation Error");
  }

  const result = await authService.login({
    email: email.trim().toLowerCase(),
    password,
  });

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: result,
  });
};

export const authController = {
  signup,
  login,
};
