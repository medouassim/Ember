import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Lesson from "../models/Lesson.js";
import Path from "../models/Path.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

// ── Lesson Management ─────────────────────────────────────────────

export async function createLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Scoping by academyId too means a pathId from another academy 404s
    // the same way a nonexistent one does — no cross-academy enumeration.
    const path = await Path.findOne({
      _id: req.body.pathId,
      academyId: req.user?.academyId,
    });

    if (!path) {
      errorResponse(res, "Path not found", StatusCodes.NOT_FOUND);
      return;
    }

    if (
      req.user?.role !== "owner" &&
      path.createdBy.toString() !== req.user?._id.toString()
    ) {
      errorResponse(
        res,
        "You can only add lessons to paths you created",
        StatusCodes.FORBIDDEN
      );
      return;
    }

    const lesson = await Lesson.create({
      ...req.body,
      academyId: req.user?.academyId,
      createdBy: req.user?._id,
    });

    successResponse(res, lesson, "Lesson created", StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function updateLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    // Instructors may only touch lessons they created; the owner can edit any lesson in the academy
    const scope: Record<string, unknown> = {
      _id: id,
      academyId: req.user?.academyId,
    };
    if (req.user?.role !== "owner") {
      scope.createdBy = req.user?._id;
    }

    const lesson = await Lesson.findOneAndUpdate(
      scope,
      { $set: req.body },
      { new: true }
    );

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, lesson, "Lesson updated");
  } catch (error) {
    next(error);
  }
}

export async function deleteLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    // Instructors may only touch lessons they created; the owner can delete any lesson in the academy
    const scope: Record<string, unknown> = {
      _id: id,
      academyId: req.user?.academyId,
    };
    if (req.user?.role !== "owner") {
      scope.createdBy = req.user?._id;
    }

    const lesson = await Lesson.findOneAndDelete(scope);

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, null, "Lesson deleted");
  } catch (error) {
    next(error);
  }
}

export async function getMyLessons(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const lessons = await Lesson.find({
      academyId: req.user?.academyId,
      createdBy: req.user?._id,
    }).sort({ floor: 1, order: 1 });

    successResponse(res, lessons, "Lessons retrieved");
  } catch (error) {
    next(error);
  }
}
export async function createInstructor(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      errorResponse(
        res,
        "username, email, and password are required",
        StatusCodes.BAD_REQUEST
      );
      return;
    }

    const existingUser = await User.findOne({ $or: [{ email }, { username }] });
    if (existingUser) {
      errorResponse(res, "username or email already in use", StatusCodes.CONFLICT);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const instructor = await User.create({
      username,
      email,
      passwordHash,
      role: "instructor",
      academyId: req.user?.academyId, // same academy as the owner creating them
    });

    const userObj = instructor.toObject() as unknown as Record<string, unknown>;
    delete userObj.passwordHash;

    successResponse(res, userObj, "Instructor account created", StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
}