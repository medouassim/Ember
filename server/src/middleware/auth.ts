import { NextFunction, Request, Response } from "express";
import { errorResponse } from "../utils/responseFormatter.js";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { StatusCodes } from "http-status-codes";

interface AccessTokenPayload {
  id: string;
  iat?: number;
  exp?: number;
}

export async function CheckAuth(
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
    ) as AccessTokenPayload;
    if (!payload) {
      errorResponse(res, "Unverified token used", StatusCodes.UNAUTHORIZED);
      return;
    }

    const user = await User.findById(payload.id).select("-passwordHash");
    if (!user) {
      errorResponse(res, "User not found or deleted", StatusCodes.UNAUTHORIZED);
      return;
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export function isInstructor(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.user?.role === "instructor" || req.user?.role === "owner") {
    next();
  } else {
    errorResponse(
      res,
      "You must be an instructor to access this route",
      StatusCodes.FORBIDDEN,
    );
  }
}

export function isOwner(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (req.user?.role === "owner") {
    next();
  } else {
    errorResponse(
      res,
      "You must be an academy owner to access this route",
      StatusCodes.FORBIDDEN,
    );
  }
}