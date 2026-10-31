import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Academy from "../models/Academy.js";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import Path from "../models/Path.js";
import Lesson from "../models/Lesson.js";
import { validHexColor } from "../utils/hexColor.js";
import { destroyImage, uploadHeroBackground } from "../config/cloudinary.js";

type Tagline = { prefix?: string; highlight?: string; suffix?: string };

function publicTagline(tagline: Tagline | undefined): Required<Tagline> | undefined {
  if (!tagline) return undefined;
  const t = {
    prefix: tagline.prefix?.trim() ?? "",
    highlight: tagline.highlight?.trim() ?? "",
    suffix: tagline.suffix?.trim() ?? "",
  };
  return t.prefix || t.highlight || t.suffix ? t : undefined;
}

/**
 * Public, unauthenticated: the directory on /academies. Only public fields
 * leave here: name, slug, subject (pathName), the tagline if there is one,
 * and the theme's primary and secondary colours if they are valid hex.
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
      location,
      heroBackground,
      heroIcons,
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
    if (location !== undefined) updates.location = location;
    if (heroIcons !== undefined) updates.heroIcons = heroIcons;
    if (heroBackground !== undefined) {
      // Dotted paths, so the uploaded image (set only by the upload route) is kept.
      if (heroBackground.kind === "image" && !existingAcademy.heroBackground?.image?.url) {
        errorResponse(res, "Upload an image first", StatusCodes.BAD_REQUEST);
        return;
      }
      updates["heroBackground.kind"] = heroBackground.kind;
      updates["heroBackground.presetId"] =
        heroBackground.kind === "preset" ? heroBackground.presetId : "";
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
// The declared MIME type comes from the browser; check the file's first bytes too.
function looksLikeImage(buffer: Buffer): boolean {
  const jpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const png = buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  const webp = buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP";
  return jpeg || png || webp;
}

async function destroyQuietly(publicId: string | undefined) {
  if (!publicId) return;
  try {
    await destroyImage(publicId);
  } catch (error) {
    // The new state is already saved; an orphaned file is only storage.
    console.error("Cloudinary destroy failed:", publicId, error);
  }
}

/**
 * Owner only (POST /academies/settings/hero-background, field "image"):
 * uploads a custom landing background and shows it. The previous upload, if
 * any, is deleted from Cloudinary once the new one is saved.
 */
export async function uploadHeroBackgroundImage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    if (!req.file) {
      errorResponse(res, "No image file provided", StatusCodes.BAD_REQUEST);
      return;
    }
    if (!looksLikeImage(req.file.buffer)) {
      errorResponse(res, "Only JPG, PNG, and WebP images are allowed", StatusCodes.BAD_REQUEST);
      return;
    }

    const academyId = req.user!.academyId;
    const existing = await Academy.findById(academyId).select("heroBackground");
    if (!existing) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    let image: { url: string; publicId: string };
    try {
      const result = await uploadHeroBackground(req.file.buffer, academyId!.toString());
      image = { url: result.secure_url, publicId: result.public_id };
    } catch (uploadError) {
      // Logged in full, reported generically (as for avatars).
      console.error("Cloudinary background upload failed:", uploadError);
      errorResponse(res, "Image upload failed. Please try again.", StatusCodes.BAD_GATEWAY);
      return;
    }

    const academy = await Academy.findByIdAndUpdate(
      academyId,
      { $set: { "heroBackground.kind": "image", "heroBackground.presetId": "", "heroBackground.image": image } },
      { new: true }
    );

    const oldPublicId = existing.heroBackground?.image?.publicId;
    if (oldPublicId && oldPublicId !== image.publicId) await destroyQuietly(oldPublicId);

    successResponse(res, academy, "Background image uploaded");
  } catch (error) {
    next(error);
  }
}

/**
 * Owner only (DELETE /academies/settings/hero-background): removes the custom
 * image. If it was showing, the landing goes back to the neutral default.
 */
export async function removeHeroBackgroundImage(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const academyId = req.user!.academyId;
    const existing = await Academy.findById(academyId).select("heroBackground");
    if (!existing) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    const update: Record<string, unknown> = { $unset: { "heroBackground.image": "" } };
    if (existing.heroBackground?.kind === "image") {
      update.$set = { "heroBackground.kind": "default", "heroBackground.presetId": "" };
    }
    const academy = await Academy.findByIdAndUpdate(academyId, update, { new: true });

    await destroyQuietly(existing.heroBackground?.image?.publicId);

    successResponse(res, academy, "Background image removed");
  } catch (error) {
    next(error);
  }
}

/**
 * Public, unauthenticated (GET /academies/:slug/paths): the academy landing's
 * path cards for logged-out visitors. Card fields only, plus floor and lesson
 * counts: no ids, no creator, no lessons or their content.
 */
export async function getPublicAcademyPaths(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const academy = await Academy.findOne({ slug: req.params.slug }).select("_id");
    if (!academy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    const [paths, lessonCounts] = await Promise.all([
      Path.find({ academyId: academy._id })
        .sort({ createdAt: 1 })
        .select("name slug description accentColor goldColor lightColor tags label icon floors")
        .lean(),
      Lesson.aggregate<{ _id: unknown; count: number }>([
        { $match: { academyId: academy._id } },
        { $group: { _id: "$pathId", count: { $sum: 1 } } },
      ]),
    ]);
    const lessonsByPath = new Map(lessonCounts.map((c) => [String(c._id), c.count]));

    const publicPaths = paths.map((path) => ({
      name: path.name,
      slug: path.slug,
      description: path.description,
      accentColor: path.accentColor,
      goldColor: path.goldColor,
      lightColor: path.lightColor,
      tags: path.tags ?? [],
      label: path.label ?? "",
      icon: path.icon ?? "",
      floorCount: path.floors?.length ?? 0,
      lessonCount: lessonsByPath.get(String(path._id)) ?? 0,
    }));

    successResponse(res, publicPaths, "Paths retrieved");
  } catch (error) {
    next(error);
  }
}
