import type { NextFunction, Request, Response } from "express";
import { HttpError } from "../utils/httpError.js";

export function errorHandler(
  err: Error & { status?: number; code?: unknown },
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.status || 500;

  if (status >= 500) {
    // Full detail stays server-side; the client never sees err.message here.
    console.error(`[${status}] ${req.method} ${req.originalUrl}`, err);
    res.status(status).json({
      success: false,
      message: "Something went wrong",
      error: "Something went wrong",
      // Only codes this app sets deliberately; driver/system codes (e.g.
      // ECONNREFUSED, Mongo's numeric codes) would leak internals.
      code: err instanceof HttpError && err.code ? err.code : "INTERNAL_ERROR",
    });
    return;
  }

  // 4xx: expected client errors (e.g. LESSON_LOCKED) — message is meant for
  // the user, no stack trace needed.
  res.status(status).json({
    success: false,
    message: err.message || "Internal Server Error",
    // Same key errorResponse() uses, plus a machine-readable code if set.
    error: err.message || "Internal Server Error",
    ...(typeof err.code === "string" ? { code: err.code } : {}),
  });
}
