import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Academy from "../models/Academy.js";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import Path from "../models/Path.js";
import Lesson from "../models/Lesson.js";

export async function getAcademies(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Only the owner's username is populated (never email) — this is a
    // public, unauthenticated endpoint.
    const academies = await Academy.find()
      .select("name slug pathName plan createdAt ownerId")
      .populate("ownerId", "username");
    successResponse(res, academies, "Academies retrieved");
  } catch (error) {
    next(error);
  }
}

export async function getAcademyBySlug(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { slug } = req.params;

    const academy = await Academy.findOne({ slug });

    if (!academy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    successResponse(res, academy, "Academy retrieved");
  } catch (error) {
    next(error);
  }
}

export async function getAcademyOverview(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const academyId = req.user!.academyId;

    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const twoWeeksAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);

    const [
      instructorCount,
      studentCount,
      pathCount,
      lessonCount,
      xpAgg,
      newStudentsThisWeek,
      newStudentsLastWeek,
    ] = await Promise.all([
      User.countDocuments({ academyId, role: "instructor" }),
      User.countDocuments({ academyId, role: "student" }),
      Path.countDocuments({ academyId }),
      Lesson.countDocuments({ academyId }),
      // XP lives on StudentProfile now, which is already academy-scoped —
      // and only students have one, so no role filter is needed.
      StudentProfile.aggregate([
        { $match: { academyId } },
        { $group: { _id: null, totalXp: { $sum: "$xp" } } },
      ]),
      User.countDocuments({
        academyId,
        role: "student",
        createdAt: { $gte: oneWeekAgo },
      }),
      User.countDocuments({
        academyId,
        role: "student",
        createdAt: { $gte: twoWeeksAgo, $lt: oneWeekAgo },
      }),
    ]);

    const totalXp = xpAgg[0]?.totalXp ?? 0;

    successResponse(
      res,
      {
        instructorCount,
        studentCount,
        pathCount,
        lessonCount,
        totalXp,
        newStudentsThisWeek,
        newStudentsLastWeek,
      },
      "Academy overview retrieved"
    );
  } catch (error) {
    next(error);
  }
}

export async function updateAcademySettings(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const academyId = req.user!.academyId
    const {
      pathName,
      theme,
      tagline,
      heroSubtitle,
      aiTutorName,
      aiTutorTone,
      aiTutorFormality,
      aiTutorHumor,
      aiTutorCustomDescription,
    } = req.body;
    const existingAcademy = await Academy.findById(academyId);
    if (!existingAcademy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    const updates: Record<string, unknown> = {};
    if (pathName !== undefined) updates.pathName = pathName;
    if (tagline !== undefined) {
      updates.tagline = { ...existingAcademy.tagline, ...tagline };
    }
    if (heroSubtitle !== undefined) updates.heroSubtitle = heroSubtitle;
    if (theme !== undefined) {
      updates.theme = { ...existingAcademy.theme, ...theme };
    }

    // Flat fields, so only what's sent gets written — the rest keep their
    // existing values without needing an explicit merge.
    if (aiTutorName !== undefined) updates.aiTutorName = aiTutorName;
    if (aiTutorTone !== undefined) updates.aiTutorTone = aiTutorTone;
    if (aiTutorFormality !== undefined) updates.aiTutorFormality = aiTutorFormality;
    if (aiTutorHumor !== undefined) updates.aiTutorHumor = aiTutorHumor;
    if (aiTutorCustomDescription !== undefined) {
      updates.aiTutorCustomDescription = aiTutorCustomDescription;
    }

    // Derived server-side rather than trusted from the client: touching any
    // tutor field means this academy is no longer running the generic default.
    const touchedTutorConfig = [
      aiTutorName,
      aiTutorTone,
      aiTutorFormality,
      aiTutorHumor,
      aiTutorCustomDescription,
    ].some((field) => field !== undefined);
    if (touchedTutorConfig) updates.aiTutorConfigured = true;

    const academy = await Academy.findByIdAndUpdate(academyId, updates, { new: true });

    successResponse(res, academy, "Academy settings updated");
  } catch (error) {
    next(error);
  }
}