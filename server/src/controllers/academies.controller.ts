import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Academy from "../models/Academy.js";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import Path from "../models/Path.js";
import Lesson from "../models/Lesson.js";
import { validHexColor } from "../utils/hexColor.js";

// The schema's default tagline, which every academy gets until its owner sets
// one. It isn't theirs, so the public directory leaves it out.
const DEFAULT_TAGLINE = new Academy().toObject().tagline;

type Tagline = { prefix?: string; highlight?: string; suffix?: string };

function publicTagline(tagline: Tagline | undefined): Required<Tagline> | undefined {
  if (!tagline) return undefined;
  const t = {
    prefix: tagline.prefix?.trim() ?? "",
    highlight: tagline.highlight?.trim() ?? "",
    suffix: tagline.suffix?.trim() ?? "",
  };
  const isDefault =
    t.prefix === DEFAULT_TAGLINE.prefix.trim() &&
    t.highlight === DEFAULT_TAGLINE.highlight.trim() &&
    t.suffix === DEFAULT_TAGLINE.suffix.trim();
  return isDefault || !(t.prefix || t.highlight || t.suffix) ? undefined : t;
}

/**
 * Public, unauthenticated: the directory on /academies. Only public fields
 * leave here: name, slug, subject (pathName), the tagline if the owner set
 * one, and the theme's primary and secondary colours if they are valid hex.
 * No ids, owners or plans; the admin dashboard has its own route.
 */
export async function getAcademies(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Hydrated, not lean: academies that never saved a theme or tagline get
    // the schema defaults, as on their own pages.
    const academies = await Academy.find().select(
      "name slug pathName tagline theme.primaryColor theme.secondaryColor"
    );

    const publicAcademies = academies.map((academy) => {
      const tagline = publicTagline(academy.tagline);
      const primaryColor = validHexColor(academy.theme?.primaryColor);
      const secondaryColor = validHexColor(academy.theme?.secondaryColor);
      return {
        name: academy.name,
        slug: academy.slug,
        pathName: academy.pathName,
        ...(tagline ? { tagline } : {}),
        theme: {
          ...(primaryColor ? { primaryColor } : {}),
          ...(secondaryColor ? { secondaryColor } : {}),
        },
      };
    });

    successResponse(res, publicAcademies, "Academies retrieved");
  } catch (error) {
    next(error);
  }
}

/**
 * Platform admin only (GET /admin/academies): what the admin dashboard lists,
 * including the plan, the creation date and the owner's username (never the
 * email).
 */
export async function getAcademiesForAdmin(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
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