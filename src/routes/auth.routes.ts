import { Router } from "express";
import { register, login, getProfile } from "../controllers/auth.controller";
import { registerValidation, loginValidation } from "../middleware/validators";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user (alumni or admin)
 * @access  Public
 */
router.post("/register", registerValidation, register);

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post("/login", loginValidation, login);

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 */
router.get("/profile", authenticate, getProfile);

export default router;
