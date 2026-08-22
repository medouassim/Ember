import { NextFunction, Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import Lesson from "../models/Lesson.js";

export async function getLessonsByfloor(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { pathId, floor } = req.params as { pathId: string; floor: string };
    const floorNum = parseInt(floor);

    if (isNaN(floorNum) || floorNum < 0) {
      errorResponse(res, "Invalid floor number", StatusCodes.BAD_REQUEST);
      return;
    }

    const lessons = await Lesson.find({
      academyId: req.user?.academyId,
      pathId,
      floor: floorNum,
    }).sort({ order: 1 });

    successResponse(res, lessons, "Lessons retrieved successfully", StatusCodes.OK);
  } catch (error) {
    next(error);
  }
}

export async function getLessonByIdOnly(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params as { id: string };

    const lesson = await Lesson.findOne({
      _id: id,
      academyId: req.user?.academyId,
    });

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, lesson, "Lesson retrieved successfully", StatusCodes.OK);
  } catch (error) {
    next(error);
  }
}

export async function getLessonById(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { pathId, floor, id } = req.params as {
      pathId: string;
      floor: string;
      id: string;
    };

    const lesson = await Lesson.findOne({
      _id: id,
      academyId: req.user?.academyId,
      pathId,
      floor: parseInt(floor),
    });

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, lesson, "Lesson retrieved successfully", StatusCodes.OK);
  } catch (error) {
    next(error);
  }
}