const express = require("express");
const router = express.Router();
const {
  createMessage,
  getMessages,
  markRead,
  deleteMessage,
} = require("../controllers/messageController");
const { protect } = require("../middleware/auth");
const rateLimit = require("express-rate-limit");

// Rate limit contact form — 5 messages per hour per IP
const contactLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: {
    success: false,
    message: "Too many messages sent. Please try again in an hour.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Public
router.post("/", contactLimiter, createMessage);

// Admin only
router.get("/", protect, getMessages);
router.patch("/:id/read", protect, markRead);
router.delete("/:id", protect, deleteMessage);

module.exports = router;
