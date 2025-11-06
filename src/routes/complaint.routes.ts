import { Router } from "express";
import {
  createComplaint,
  getAllComplaints,
  getMyComplaints,
  getComplaintById,
  replyToComplaint,
  updateComplaintStatus,
  deleteComplaint,
} from "../controllers/complaint.controller";
import { authenticate, isAdmin } from "../middleware/auth.middleware";
import {
  complaintValidation,
  complaintReplyValidation,
} from "../middleware/validators";

const router = Router();

/**
 * @route   GET /api/complaints/my
 * @desc    Get current user's complaints
 * @access  Private
 */
router.get("/my", authenticate, getMyComplaints);

/**
 * @route   GET /api/complaints
 * @desc    Get all complaints
 * @access  Private (Admin only)
 */
router.get("/", authenticate, isAdmin, getAllComplaints);

/**
 * @route   GET /api/complaints/:id
 * @desc    Get complaint by ID
 * @access  Private
 */
router.get("/:id", authenticate, getComplaintById);

/**
 * @route   POST /api/complaints
 * @desc    Create new complaint
 * @access  Private
 */
router.post("/", authenticate, complaintValidation, createComplaint);

/**
 * @route   POST /api/complaints/:id/reply
 * @desc    Reply to complaint
 * @access  Private (Admin only)
 */
router.post(
  "/:id/reply",
  authenticate,
  isAdmin,
  complaintReplyValidation,
  replyToComplaint
);

/**
 * @route   PATCH /api/complaints/:id/status
 * @desc    Update complaint status
 * @access  Private (Admin only)
 */
router.patch("/:id/status", authenticate, isAdmin, updateComplaintStatus);

/**
 * @route   DELETE /api/complaints/:id
 * @desc    Delete complaint
 * @access  Private (Admin only)
 */
router.delete("/:id", authenticate, isAdmin, deleteComplaint);

export default router;
