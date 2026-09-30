import { NextFunction, Request, Response } from "express";
import User, { type IUserDocument } from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import Academy from "../models/Academy.js";
import { getStudentProfileFor } from "../lib/studentProfile.js";
import jwt from "jsonwebtoken";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import bcrypt from "bcryptjs";

export async function login(req: Request, res: Response, next: NextFunction) {
  const { password, email, academySlug } = req.body;

  try {
    // Email alone is no longer a unique identifier — the same address can hold
    // separate accounts on different academies, so the login has to say which.
    const academy = await Academy.findOne({ slug: academySlug });
    if (!academy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    const user = await User.findOne({ academyId: academy._id, email });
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
  const { username, email, password, academySlug } = req.body;

  try {
    if (!username || !email || !password || !academySlug) {
      errorResponse(
        res,
        "username, email, password, and academySlug are required",
        StatusCodes.BAD_REQUEST,
      );
      return;
    }

    const academy = await Academy.findOne({ slug: academySlug });
    if (!academy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    // Scoped to this academy — the same email/username is free to exist as a
    // separate account on a different academy.
    const existingUser = await User.findOne({
      academyId: academy._id,
      $or: [{ email }, { username }],
    });
    if (existingUser) {
      errorResponse(
        res,
        "username or email already in use for this academy",
        StatusCodes.CONFLICT
      );
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // Everyone who self-registers is a student.
    // Instructors are promoted by the academy owner separately.
    const createdUser = await User.create({
      username,
      email,
      passwordHash,
      role: "student",
      academyId: academy._id,
    });

    // Self-registration always produces a student, so every registration also
    // gets the learning-state record. Instructor/owner flows deliberately
    // create only a User — they have no StudentProfile.
    await StudentProfile.create({
      userId: createdUser._id,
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

    // Students carry their learning state in a linked StudentProfile. Attaching
    // it here keeps the frontend to a single call for the full picture, while
    // still keeping identity and learning data as separate objects.
    // `req.user` is a hydrated document at runtime, typed as IUser.
    const userObj = (user as unknown as IUserDocument).toObject();
    delete (userObj as Record<string, unknown>).passwordHash;
    const studentProfile = await getStudentProfileFor(user);

    successResponse(
      res,
      { ...userObj, studentProfile },
      "User is authenticated"
    );
  } catch (error) {
    next(error);
  }
}