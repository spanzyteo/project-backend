import { body } from "express-validator";

// Registration validation
export const registerValidation = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required")
    .isLength({ min: 2 })
    .withMessage("First name must be at least 2 characters"),
  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required")
    .isLength({ min: 2 })
    .withMessage("Last name must be at least 2 characters"),
  body("graduationYear")
    .isInt({ min: 1950, max: new Date().getFullYear() + 10 })
    .withMessage("Please provide a valid graduation year"),
  body("department").trim().notEmpty().withMessage("Department is required"),
  body("role")
    .optional()
    .isIn(["ADMIN", "ALUMNI"])
    .withMessage("Role must be either ADMIN or ALUMNI"),
];

// Login validation
export const loginValidation = [
  body("email")
    .isEmail()
    .withMessage("Please provide a valid email address")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];

// Event validation
export const eventValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Event title is required")
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Event description is required")
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters"),
  body("eventDate")
    .notEmpty()
    .withMessage("Event date is required")
    .isISO8601()
    .withMessage("Please provide a valid date")
    .custom((value) => {
      const eventDate = new Date(value);
      if (eventDate < new Date()) {
        throw new Error("Event date cannot be in the past");
      }
      return true;
    }),
  body("location").optional().trim(),
];

// Announcement validation
export const announcementValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Announcement title is required")
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),
  body("message")
    .trim()
    .notEmpty()
    .withMessage("Announcement message is required")
    .isLength({ min: 10 })
    .withMessage("Message must be at least 10 characters"),
];

// Complaint validation
export const complaintValidation = [
  body("subject")
    .trim()
    .notEmpty()
    .withMessage("Subject is required")
    .isLength({ min: 3, max: 200 })
    .withMessage("Subject must be between 3 and 200 characters"),
  body("message")
    .trim()
    .notEmpty()
    .withMessage("Message is required")
    .isLength({ min: 10 })
    .withMessage("Message must be at least 10 characters"),
];

// Complaint reply validation
export const complaintReplyValidation = [
  body("message")
    .trim()
    .notEmpty()
    .withMessage("Reply message is required")
    .isLength({ min: 5 })
    .withMessage("Reply must be at least 5 characters"),
];

// Service schedule validation
export const scheduleValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Activity title is required")
    .isLength({ min: 3, max: 200 })
    .withMessage("Title must be between 3 and 200 characters"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ min: 10 })
    .withMessage("Description must be at least 10 characters"),
  body("activityDate")
    .notEmpty()
    .withMessage("Activity date is required")
    .isISO8601()
    .withMessage("Please provide a valid date"),
  body("status")
    .optional()
    .isIn(["COMPLETED", "UPCOMING"])
    .withMessage("Status must be either COMPLETED or UPCOMING"),
];
