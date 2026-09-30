import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import StudentProfile from "../models/StudentProfile.js";
import PomodoroSession from "../models/Pomodoro.js";

const POMODORO_XP = 5; // XP awarded for completing a session

export async function startSession(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?._id;
    const { duration = 25, lessonId } = req.body;

    const session = await PomodoroSession.create({
      userId,
      duration,
      lessonId: lessonId || null,
      completed: false,
      xpAwarded: 0,
    });

    successResponse(res, session, "Pomodoro session started", StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function completeSession(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?._id;
    const { sessionId } = req.body;
    if (!sessionId) {
      errorResponse(res, "sessionId is required", StatusCodes.BAD_REQUEST);
      return;
    }

    // Find the session
    const session = await PomodoroSession.findOne({ _id: sessionId, userId });
    if (!session) {
      errorResponse(res, "Session not found", StatusCodes.NOT_FOUND);
      return;
    }

    if (session.completed) {
      errorResponse(res, "Session already completed", StatusCodes.BAD_REQUEST);
      return;
    }

    // Mark session complete + award XP
    session.completed = true;
    session.xpAwarded = POMODORO_XP;
    await session.save();

    // XP and pomodoro stats live on the student's profile now.
    const profile = await StudentProfile.findOneAndUpdate(
      { userId },
      {
        $inc: {
          xp: POMODORO_XP,
          pomodoroStreak: 1,
          totalPomodoroSessions: 1,
        },
        $set: { lastPomodoroDate: new Date() },
      },
      { new: true }
    );

    if (!profile) {
      errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(
      res,
      {
        session,
        xpAwarded: POMODORO_XP,
        totalXp: profile.xp,
        pomodoroStreak: profile.pomodoroStreak,
      },
      "Pomodoro session completed"
    );
  } catch (error) {
    next(error);
  }
}

export async function getStreak(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const userId = req.user?._id;

    const profile = await StudentProfile.findOne({ userId }).select(
      "pomodoroStreak totalPomodoroSessions"
    );

    if (!profile) {
      errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(
      res,
      {
        pomodoroStreak: profile.pomodoroStreak,
        totalPomodoroSessions: profile.totalPomodoroSessions,
      },
      "Pomodoro streak retrieved"
    );
  } catch (error) {
    next(error);
  }
}