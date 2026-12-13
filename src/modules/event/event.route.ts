
import { Router } from "express";
import { eventController } from "./event.controller.js";
import auth from "../../middleware/auth.middleware.js";

const router = Router();

// Organizer only
router.post("/", auth("organizer"), eventController.createEvent);
router.patch("/:id", auth("organizer"), eventController.updateEvent);
router.delete("/:id", auth("organizer"), eventController.deleteEvent);

// Public routes
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);

export const eventRouter = router;
