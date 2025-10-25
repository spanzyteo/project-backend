import { Router } from "express";
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from "../controllers/event.controller";
import { authenticate, isAdmin } from "../middleware/auth.middleware";
import { eventValidation } from "../middleware/validators";
import { upload } from "../utils/upload";

const router = Router();

/**
 * @route   GET /api/events
 * @desc    Get all events
 * @access  Private
 */
router.get("/", authenticate, getAllEvents);

/**
 * @route   GET /api/events/:id
 * @desc    Get event by ID
 * @access  Private
 */
router.get("/:id", authenticate, getEventById);

/**
 * @route   POST /api/events
 * @desc    Create new event
 * @access  Private (Admin only)
 */
router.post(
  "/",
  authenticate,
  isAdmin,
  upload.single("eventImage"),
  eventValidation,
  createEvent
);

/**
 * @route   PUT /api/events/:id
 * @desc    Update event
 * @access  Private (Admin only)
 */
router.put(
  "/:id",
  authenticate,
  isAdmin,
  upload.single("eventImage"),
  updateEvent
);

/**
 * @route   DELETE /api/events/:id
 * @desc    Delete event
 * @access  Private (Admin only)
 */
router.delete("/:id", authenticate, isAdmin, deleteEvent);

export default router;
