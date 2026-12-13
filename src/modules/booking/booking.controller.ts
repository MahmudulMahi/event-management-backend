
import type { Request, Response } from "express";

import { bookingService } from "./booking.service.js";
import AppError from "../../utils/AppError.js";

import type {
  ICreateBookingPayload,
  IUpdateBookingPayload,
} from "./booking.interface.js";

// POST /api/v1/bookings
const createBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  const payload = req.body as ICreateBookingPayload;

  const result = await bookingService.createBooking(
    payload,
    req.user.id
  );

  res.status(201).json({
    success: true,
    message: "Booking created successfully",
    data: result,
  });
};

// GET /api/v1/bookings
const getAllBookings = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  const result = await bookingService.getAllBookings(
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Bookings retrieved successfully",
    data: result,
  });
};

// GET /api/v1/bookings/:id
const getSingleBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  const id = Number(req.params.id);

  const result = await bookingService.getSingleBooking(
    id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Booking retrieved successfully",
    data: result,
  });
};

// PATCH /api/v1/bookings/:id
const updateBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  const id = Number(req.params.id);
  const payload = req.body as IUpdateBookingPayload;

  const result = await bookingService.updateBooking(
    id,
    req.user.id,
    payload
  );

  res.status(200).json({
    success: true,
    message: "Booking updated successfully",
    data: result,
  });
};

// DELETE /api/v1/bookings/:id
const deleteBooking = async (
  req: Request,
  res: Response
): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  const id = Number(req.params.id);

  const result = await bookingService.deleteBooking(
    id,
    req.user.id
  );

  res.status(200).json({
    success: true,
    message: "Booking deleted successfully",
    data: result,
  });
};

export const bookingController = {
  createBooking,
  getAllBookings,
  getSingleBooking,
  updateBooking,
  deleteBooking,
};
