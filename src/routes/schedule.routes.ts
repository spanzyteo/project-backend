import { Router } from "express";
import {
  createSchedule,
  getAllSchedules,
  getUpcomingSchedules,
  getCompletedSchedules,
  getScheduleById,
  updateSchedule,
  deleteSchedule,
} from "../controllers/schedule.controller";
import { authenticate, isAdmin } from "../middleware/auth.middleware";
import { scheduleValidation } from "../middleware/validators";

const router = Router();

/**
 * @route   GET /api/schedules
 * @desc    Get all schedules
 * @access  Private
 */
router.get("/", authenticate, getAllSchedules);

/**
 * @route   GET /api/schedules/upcoming
 * @desc    Get upcoming schedules
 * @access  Private
 */
router.get("/upcoming", authenticate, getUpcomingSchedules);

/**
 * @route   GET /api/schedules/completed
 * @desc    Get completed schedules
 * @access  Private
 */
router.get("/completed", authenticate, getCompletedSchedules);

/**
 * @route   GET /api/schedules/:id
 * @desc    Get schedule by ID
 * @access  Private
 */
router.get("/:id", authenticate, getScheduleById);

/**
 * @route   POST /api/schedules
 * @desc    Create new schedule
 * @access  Private (Admin only)
 */
router.post("/", authenticate, isAdmin, scheduleValidation, createSchedule);

/**
 * @route   PUT /api/schedules/:id
 * @desc    Update schedule
 * @access  Private (Admin only)
 */
router.put("/:id", authenticate, isAdmin, updateSchedule);

/**
 * @route   DELETE /api/schedules/:id
 * @desc    Delete schedule
 * @access  Private (Admin only)
 */
router.delete("/:id", authenticate, isAdmin, deleteSchedule);

export default router;
