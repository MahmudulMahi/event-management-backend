
import bcrypt from "bcrypt";
import jwt, { type SignOptions } from "jsonwebtoken";

import pool from "../../config/db.js";
import AppError from "../../utils/AppError.js";

import type {
  ISignupPayload,
  ILoginPayload,
  IUser,
  IUserResponse,
  ILoginResponse,
} from "./auth.interface.js";

const signup = async (
  payload: ISignupPayload
): Promise<IUserResponse> => {
  const { name, email, password } = payload;

  const role = payload.role ?? "attendee";

  // Check existing email
  const existingUser = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email]
  );

  if (existingUser.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    const result = await pool.query<IUserResponse>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, role]
    );

    return result.rows[0]!;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new AppError(409, "Email already registered");
    }

    throw error;
  }
};

const login = async (
  payload: ILoginPayload
): Promise<ILoginResponse> => {
  const { email, password } = payload;

  // Find user
  const result = await pool.query<IUser>(
    "SELECT * FROM users WHERE email = $1",
    [email]
  );

  const user = result.rows[0];

  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  // Compare password
  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  // JWT secret
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const expiresIn = (
    process.env.JWT_EXPIRES_IN || "7d"
  ) as SignOptions["expiresIn"];

  // Generate JWT
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    secret,
    {
      expiresIn,
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authService = {
  signup,
  login,
};
