import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import PlatformAdmin from "../models/PlatformAdmin.js";
import { errorResponse } from "../utils/responseFormatter.js";

// Fully separate from the academy-user auth system — a regular User JWT
// has no `type` field, so it will never satisfy the `type === "platformAdmin"`
// check below, and a platform admin JWT has no academy/role fields the
// existing CheckAuth middleware relies on.
declare global {
  namespace Express {
    interface Request {
      platformAdmin?: {
        id: string;
        username: string;
        email: string;
      };
    }
  }
}

interface PlatformAdminTokenPayload {
  id: string;
  type: string;
  iat?: number;
  exp?: number;
}

export async function platformAdminAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      errorResponse(res, "No authorization header", StatusCodes.UNAUTHORIZED);
      return;
    }

    const token = authHeader.split(" ")[1];
    if (!token) {
      errorResponse(res, "No token provided", StatusCodes.UNAUTHORIZED);
      return;
    }

    const payload = jwt.verify(
      token,
      process.env.JWT_SECRET!,
    ) as PlatformAdminTokenPayload;

    if (!payload || payload.type !== "platformAdmin") {
      errorResponse(res, "Not a valid platform admin token", StatusCodes.UNAUTHORIZED);
      return;
    }

    const admin = await PlatformAdmin.findById(payload.id).select("-passwordHash");
    if (!admin) {
      errorResponse(res, "Platform admin not found or deleted", StatusCodes.UNAUTHORIZED);
      return;
    }

    req.platformAdmin = {
      id: admin._id.toString(),
      username: admin.username,
      email: admin.email,
    };
    next();
  } catch (err) {
    next(err);
  }
}
