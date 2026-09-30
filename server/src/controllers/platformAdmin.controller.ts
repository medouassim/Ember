import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { StatusCodes } from "http-status-codes";
import PlatformAdmin from "../models/PlatformAdmin.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";

export async function loginPlatformAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { email, password } = req.body;

  try {
    const admin = await PlatformAdmin.findOne({ email });
    if (!admin) {
      errorResponse(res, "Invalid email or password", StatusCodes.UNAUTHORIZED);
      return;
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      errorResponse(res, "Invalid email or password", StatusCodes.UNAUTHORIZED);
      return;
    }

    // `type: "platformAdmin"` is the marker that separates this token from
    // a regular academy-user token — platformAdminAuth checks it explicitly.
    const token = jwt.sign(
      { id: admin._id.toString(), type: "platformAdmin" },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.TOKEN_EXPIRY || "7d" } as jwt.SignOptions,
    );

    successResponse(
      res,
      { username: admin.username, email: admin.email },
      "Login successful",
      StatusCodes.OK,
      token,
    );
  } catch (error) {
    next(error);
  }
}

export async function checkPlatformAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const admin = req.platformAdmin;
    if (!admin) {
      throw new Error("Platform admin not found");
    }
    successResponse(res, admin, "Platform admin is authenticated");
  } catch (error) {
    next(error);
  }
}
