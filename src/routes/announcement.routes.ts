import { Router } from "express";
import {
  createAnnouncement,
  getAllAnnouncements,
  getAnnouncementById,
  updateAnnouncement,
  deleteAnnouncement,
} from "../controllers/announcement.controller";
import { authenticate, isAdmin } from "../middleware/auth.middleware";
import { announcementValidation } from "../middleware/validators";
import { upload } from "../utils/upload";

const router = Router();

/**
 * @route   GET /api/announcements
 * @desc    Get all announcements
 * @access  Private
 */
router.get("/", authenticate, getAllAnnouncements);

/**
 * @route   GET /api/announcements/:id
 * @desc    Get announcement by ID
 * @access  Private
 */
router.get("/:id", authenticate, getAnnouncementById);

/**
 * @route   POST /api/announcements
 * @desc    Create new announcement
 * @access  Private (Admin only)
 */
router.post(
  "/",
  authenticate,
  isAdmin,
  upload.single("announcementImage"),
  announcementValidation,
  createAnnouncement
);

/**
 * @route   PUT /api/announcements/:id
 * @desc    Update announcement
 * @access  Private (Admin only)
 */
router.put(
  "/:id",
  authenticate,
  isAdmin,
  upload.single("announcementImage"),
  updateAnnouncement
);

/**
 * @route   DELETE /api/announcements/:id
 * @desc    Delete announcement
 * @access  Private (Admin only)
 */
router.delete("/:id", authenticate, isAdmin, deleteAnnouncement);

export default router;
