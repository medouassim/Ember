import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import type { Request } from "express";
import Academy from "../models/Academy.js";
import { tutorDisplayName } from "../lib/buildTutorPrompt.js";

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

// AI limiter — tutor chat. Runs after CheckAuth, so the message can use the
// student's academy's tutor name; only looked up once the limit is hit.
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20, // 20 messages per minute
  message: async (req: Request) => {
    const academy = await Academy.findById(req.user?.academyId)
      .select("aiTutorName aiTutorConfigured")
      .lean();
    const name = academy ? tutorDisplayName(academy) : "Your tutor";
    return {
      success: false,
      message: `${name} needs a breather. Try again in a minute 😄`,
    };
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

// Written-lesson submit — each request can fan out into many model calls.
// Keyed per user (mount after CheckAuth); falls back to IP just in case.
export const writtenSubmitLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // 5 submissions per minute per user
  keyGenerator: (req) => req.user?._id.toString() ?? ipKeyGenerator(req.ip ?? ""),
  message: {
    success: false,
    message: "Too many submissions. Please wait a minute and try again.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});
