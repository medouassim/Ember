import rateLimit from "express-rate-limit";

// Global limiter — all routes
export const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per 15 min per IP
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// AI limiter — Jimmy chat
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 messages per minute
  message: {
    success: false,
    message: "Jimmy needs a breather. Try again in a minute 😄",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Inquiry limiter — public unauthenticated form, keep spam down
export const inquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // 5 submissions per hour per IP
  message: {
    success: false,
    message: "Too many submissions. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Auth limiter — prevent brute force
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 login attempts per 15 min
  message: {
    success: false,
    message: "Too many attempts. Please wait 15 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});