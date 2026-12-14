import express, { type Request, type Response } from "express";
import globalErrorHandler from "./middleware/error.middleware.js";
import { authRoute } from "./modules/auth/auth.route.js";
import { eventRouter } from "./modules/event/event.route.js";
import { bookingRouter } from "./modules/booking/booking.route.js";

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API",
  });
});

// Authentication module
app.use("/api/v1/auth", authRoute);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

app.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive server is healthy",
  });
});

// Global error handler

app.use(globalErrorHandler);

// Health check route

export default app;
