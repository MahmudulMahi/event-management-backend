import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import auth from "../../middleware/auth.middleware.js";

const router = Router();

// Attendee and Organizer
router.post(
  "/",
  auth("attendee", "organizer"),
  bookingController.createBooking
);

// Any authenticated user
router.get(
  "/",
  auth("attendee", "organizer"),
  bookingController.getAllBookings
);

// Booking owner only
router.patch(
  "/:id/cancel",
  auth("attendee", "organizer"),
  bookingController.deleteBooking
);

export const bookingRouter = router;