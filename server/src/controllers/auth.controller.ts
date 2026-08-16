import { NextFunction, Request, Response } from "express";
import User from "../models/User.js";
import Academy from "../models/Academy.js";
import jwt from "jsonwebtoken";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import bcrypt from "bcrypt";

export async function login(req: Request, res: Response, next: NextFunction) {
  const { password, email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      errorResponse(res, "Invalid email or password", StatusCodes.UNAUTHORIZED);
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      errorResponse(res, "Invalid email or password", StatusCodes.UNAUTHORIZED);
      return;
    }

    const token = jwt.sign(
      { id: user._id.toString() },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.TOKEN_EXPIRY || "7d" } as jwt.SignOptions
    );

    const userObj = user.toObject() as unknown as Record<string, unknown>;
    delete userObj.passwordHash;

    successResponse(res, userObj, "Login successful", StatusCodes.OK, token);
  } catch (error) {
    next(error);
  }
}

export async function register(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { username, email, password, academySlug, role } = req.body;

  try {
    if (!username || !email || !password || !academySlug) {
      errorResponse(
        res,
        "username, email, password, and academySlug are required",
        StatusCodes.BAD_REQUEST,
      );
      return;
    }

    // Find the academy the user is registering into
    const academy = await Academy.findOne({ slug: academySlug });
    if (!academy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      errorResponse(res, "username or email already in use", StatusCodes.CONFLICT);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Only allow "student" or "instructor" at registration —
    // "owner" is assigned only via the academy seed/creation flow
    const finalRole = role === "instructor" ? "instructor" : "student";

    const createdUser = await User.create({
      username,
      email,
      passwordHash,
      role: finalRole,
      academyId: academy._id,
    });

    const token = jwt.sign(
      { id: createdUser._id.toString() },
      process.env.JWT_SECRET!,
      { expiresIn: process.env.TOKEN_EXPIRY || "7d" } as jwt.SignOptions
    );

    const userObj = createdUser.toObject() as unknown as Record<string, unknown>;
    delete userObj.passwordHash;

    successResponse(
      res,
      userObj,
      "Registration successful",
      StatusCodes.CREATED,
      token
    );
  } catch (error) {
    next(error);
  }
}

export async function checkUser(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const user = req.user;
  try {
    if (!user) {
      throw new Error("User not found");
    }
    successResponse(res, user, "User is authenticated");
  } catch (error) {
    next(error);
  }
}