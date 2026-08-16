import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Lesson from "../models/Lesson.js";

// ── Lesson Management ─────────────────────────────────────────────

export async function createLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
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

    // Only update lessons that belong to the instructor's own academy
    const lesson = await Lesson.findOneAndUpdate(
      { _id: id, academyId: req.user?.academyId },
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

    const lesson = await Lesson.findOneAndDelete({
      _id: id,
      academyId: req.user?.academyId,
    });

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, null, "Lesson deleted");
  } catch (error) {
    next(error);
  }
}