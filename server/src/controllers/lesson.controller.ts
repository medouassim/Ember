import { NextFunction, Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import Lesson from "../models/Lesson.js";
import { ILesson } from "../types/models/lesson.js";

export async function getLessonsByfloor(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { house, floor } = req.params as { house: string; floor: string };
    const floorNum = parseInt(floor);

    if (isNaN(floorNum) || floorNum < 0) {
      errorResponse(res, "Invalid floor number", StatusCodes.BAD_REQUEST);
      return;
    }

    const validHouses: ILesson["house"][] = [
      "intro-computers",
      "frontend",
      "backend",
      "fullstack",
      "cs-fundamentals",
      "nextjs",
    ];

    if (!validHouses.includes(house as ILesson["house"])) {
      errorResponse(res, "Invalid house/path", StatusCodes.BAD_REQUEST);
      return;
    }

    const lessons = await Lesson.find({
      academyId: req.user?.academyId,
      house: house as ILesson["house"],
      floor: floorNum,
    }).sort({ order: 1 });

    successResponse(res, lessons, "Lessons retrieved successfully", StatusCodes.OK);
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
    const { house, floor, id } = req.params as {
      house: string;
      floor: string;
      id: string;
    };

    const lesson = await Lesson.findOne({
      _id: id,
      academyId: req.user?.academyId,
      house: house as ILesson["house"],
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