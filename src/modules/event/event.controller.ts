
import type { Request, Response } from "express";
import { eventService } from "./event.service.js";
import AppError from "../../utils/AppError.js";

import type {
  ICreateEventPayload,
  IUpdateEventPayload,
} from "./event.interface.js";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const isValidDate = (value: unknown): value is string => {
  return (
    typeof value === "string" &&
    value.trim().length > 0 &&
    !Number.isNaN(Date.parse(value))
  );
};

const validateEventFields = (
  body: Record<string, unknown>,
  isUpdate = false
): void => {
  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  for (const key of Object.keys(body)) {
    if (!allowedFields.includes(key)) {
      throw new AppError(400, `Invalid field: ${key}`);
    }
  }

  if (isUpdate && Object.keys(body).length === 0) {
    throw new AppError(400, "At least one field is required to update");
  }

  const requiredFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  if (!isUpdate) {
    for (const field of requiredFields) {
      if (body[field] === undefined || body[field] === null) {
        throw new AppError(400, `${field} is required`);
      }
    }
  }

  const stringFields = [
    "title",
    "description",
    "category",
    "location",
  ] as const;

  for (const field of stringFields) {
    if (
      body[field] !== undefined &&
      (typeof body[field] !== "string" || !body[field].trim())
    ) {
      throw new AppError(400, `${field} must be a non-empty string`);
    }
  }

  if (body.date !== undefined && !isValidDate(body.date)) {
    throw new AppError(400, "Invalid event date");
  }

  if (
    body.total_seats !== undefined &&
    (!Number.isInteger(body.total_seats) || Number(body.total_seats) <= 0)
  ) {
    throw new AppError(400, "total_seats must be a positive integer");
  }

  if (
    body.price !== undefined &&
    (typeof body.price !== "number" ||
      !Number.isFinite(body.price) ||
      body.price < 0)
  ) {
    throw new AppError(400, "price must be a non-negative number");
  }
};

const getValidId = (value: string): number => {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  return id;
};

// POST /api/v1/events
const createEvent = async (req: Request, res: Response): Promise<void> => {
  if (!isObject(req.body)) {
    throw new AppError(400, "Invalid request body");
  }

  validateEventFields(req.body);

  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  const payload = req.body as unknown as ICreateEventPayload;

  const result = await eventService.createEvent(payload, req.user.id);

  res.status(201).json({
    success: true,
    message: "Event created successfully",
    data: result,
  });
};

// GET /api/v1/events
const getAllEvents = async (req: Request, res: Response): Promise<void> => {
  const search = req.query.search;

  if (search !== undefined && typeof search !== "string") {
    throw new AppError(400, "Invalid search query");
  }

  const result = await eventService.getAllEvents(search);

  res.status(200).json({
    success: true,
    message: "Events retrieved successfully",
    data: result,
  });
};

// GET /api/v1/events/:id
const getSingleEvent = async (req: Request, res: Response): Promise<void> => {
  const id = getValidId(req.params.id! as string);

  const result = await eventService.getSingleEvent(id);

  res.status(200).json({
    success: true,
    message: "Event retrieved successfully",
    data: result,
  });
};

// PATCH /api/v1/events/:id
const updateEvent = async (req: Request, res: Response): Promise<void> => {
  const id = getValidId(req.params.id! as string);

  if (!isObject(req.body)) {
    throw new AppError(400, "Invalid request body");
  }

  validateEventFields(req.body, true);

  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  const payload = req.body as IUpdateEventPayload;

  const result = await eventService.updateEvent(
    id,
    req.user.id,
    payload
  );

  res.status(200).json({
    success: true,
    message: "Event updated successfully",
    data: result,
  });
};

// DELETE /api/v1/events/:id
const deleteEvent = async (req: Request, res: Response): Promise<void> => {
  const id = getValidId(req.params.id! as string);

  if (!req.user) {
    throw new AppError(401, "You are not authorized");
  }

  await eventService.deleteEvent(id, req.user.id);

  res.status(200).json({
    success: true,
    message: "Event deleted successfully",
    data: null,
  });
};

export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
