import { Router } from "express";
import {
  getAllAlumni,
  getUserById,
  updateProfile,
  deleteUser,
  getStatistics,
} from "../controllers/user.controller";
import { authenticate, isAdmin } from "../middleware/auth.middleware";
import { upload } from "../utils/upload";

const router = Router();

/**
 * @route   GET /api/users
 * @desc    Get all alumni with filters
 * @access  Private
 */
router.get("/", authenticate, getAllAlumni);

/**
 * @route   GET /api/users/statistics
 * @desc    Get alumni statistics
 * @access  Private (Admin only)
 */
router.get("/statistics", authenticate, isAdmin, getStatistics);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get("/:id", authenticate, getUserById);

/**
 * @route   PUT /api/users/profile
 * @desc    Update own profile
 * @access  Private
 */
router.put(
  "/profile",
  authenticate,
  upload.single("profileImage"),
  updateProfile
);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Admin only)
 */
router.delete("/:id", authenticate, isAdmin, deleteUser);

export default router;
