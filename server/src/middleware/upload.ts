import multer, { MulterError } from "multer";
import type { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse } from "../utils/responseFormatter.js";

export const MAX_AVATAR_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

// Buffered in memory rather than written to disk — the handler streams straight
// through to Cloudinary, so nothing needs to touch the filesystem.
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_AVATAR_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error("Only JPG, PNG, and WebP images are allowed"));
  },
}).single("avatar");

export const MAX_HERO_BACKGROUND_BYTES = 3 * 1024 * 1024; // 3MB

const heroBackgroundUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_HERO_BACKGROUND_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error("Only JPG, PNG, and WebP images are allowed"));
  },
}).single("image");

/** The academy landing background upload, with the same error handling as avatars. */
export function uploadHeroBackgroundImage(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  heroBackgroundUpload(req, res, (err: unknown) => {
    if (err instanceof MulterError) {
      let message: string;
      if (err.code === "LIMIT_FILE_SIZE") {
        message = "Image must be 3MB or smaller";
      } else if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
        message = "Upload a single image using the 'image' field";
      } else {
        message = "Upload failed. Please try again.";
      }
      errorResponse(res, message, StatusCodes.BAD_REQUEST);
      return;
    }

    if (err instanceof Error) {
      errorResponse(res, err.message, StatusCodes.BAD_REQUEST);
      return;
    }

    next();
  });
}

/**
 * Runs the avatar upload middleware, converting multer's thrown errors into
 * actionable 400s. Without this they'd fall through to the global handler and
 * surface as opaque 500s.
 */
export function uploadAvatarImage(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  avatarUpload(req, res, (err: unknown) => {
    if (err instanceof MulterError) {
      let message: string;
      if (err.code === "LIMIT_FILE_SIZE") {
        message = "Image must be 5MB or smaller";
      } else if (err.code === "LIMIT_FILE_COUNT" || err.code === "LIMIT_UNEXPECTED_FILE") {
        message = "Upload a single image using the 'avatar' field";
      } else {
        message = "Upload failed. Please try again.";
      }
      errorResponse(res, message, StatusCodes.BAD_REQUEST);
      return;
    }

    if (err instanceof Error) {
      // Comes from fileFilter — already a user-facing message.
      errorResponse(res, err.message, StatusCodes.BAD_REQUEST);
      return;
    }

    next();
  });
}
