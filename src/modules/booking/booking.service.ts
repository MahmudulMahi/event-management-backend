
import pool from "../../config/db.js";
import AppError from "../../utils/AppError.js";

import type {
  ICreateBookingPayload,
  IUpdateBookingPayload,
} from "./booking.interface.js";

// Create Booking
const createBooking = async (
  payload: ICreateBookingPayload,
  userId: number
) => {
  const { event_id, quantity } = payload;

  const result = await pool.query(
    `INSERT INTO bookings (
      user_id,
      event_id,
      quantity,
      total_price
    )
    SELECT $1, id, $3, price * $3
    FROM events
    WHERE id = $2
    RETURNING *`,
    [userId, event_id, quantity]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  return result.rows[0];
};

// Get All Bookings
const getAllBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT *
     FROM bookings
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return result.rows;
};

// Get Single Booking
const getSingleBooking = async (
  id: number,
  userId: number
) => {
  const result = await pool.query(
    `SELECT *
     FROM bookings
     WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Booking not found");
  }

  return result.rows[0];
};

// Update Booking
const updateBooking = async (
  id: number,
  userId: number,
  payload: IUpdateBookingPayload
) => {
  const { quantity } = payload;

  const result = await pool.query(
    `UPDATE bookings AS b
     SET
       quantity = $1,
       total_price = e.price * $1
     FROM events AS e
     WHERE b.event_id = e.id
       AND b.id = $2
       AND b.user_id = $3
     RETURNING b.*`,
    [quantity, id, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Booking not found");
  }

  return result.rows[0];
};

// Delete Booking
const deleteBooking = async (
  id: number,
  userId: number
) => {
  const result = await pool.query(
    `DELETE FROM bookings
     WHERE id = $1 AND user_id = $2
     RETURNING *`,
    [id, userId]
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Booking not found");
  }

  return result.rows[0];
};

export const bookingService = {
  createBooking,
  getAllBookings,
  getSingleBooking,
  updateBooking,
  deleteBooking,
};
