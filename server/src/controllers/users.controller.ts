import { NextFunction, Request, Response } from "express";
import User from "../models/User.js";
import StudentProfile from "../models/StudentProfile.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";
import { uploadAvatar } from "../config/cloudinary.js";
import { getStudentProfileFor } from "../lib/studentProfile.js";

export async function getMe(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const user = await User.findById(req.user?._id).select("-passwordHash").lean();
        if(!user) {
            errorResponse(res, "User Not Found", StatusCodes.NOT_FOUND);
            return;
        }

        // Students get their learning state nested alongside their identity;
        // instructors and owners get `studentProfile: null`.
        const studentProfile = await getStudentProfileFor(user);

        successResponse(res, { ...user, studentProfile }, "User Retrieved")
    } catch(error) {
        next(error)
    }

}

export async function updateMe(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        // `pathId` enrolls the student in a path (adding it to `enrolledPaths`
        // if new) and makes it the active one. Every other field is a plain $set.
        const { pathId, socialLinks, ...rest } = req.body

        const fields: Record<string, unknown> = { ...rest }

        // Written as dot-paths so a partial socialLinks payload merges into the
        // existing subdocument instead of replacing it (which would silently drop
        // the links the client didn't send). Zod has already stripped any key
        // outside the five known ones, so these paths can't be used to reach
        // other fields.
        if (socialLinks) {
            for (const [key, value] of Object.entries(socialLinks)) {
                fields[`socialLinks.${key}`] = value
            }
        }

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            { $set: fields },
            {new: true}
        ).select("-passwordHash").lean()

        if(!user) {
            errorResponse(res, "User Not Found", StatusCodes.NOT_FOUND);
            return
        }

        // `pathId` enrolls the student and makes that path active — learning
        // state, so it lands on StudentProfile rather than User. Kept on this
        // endpoint (rather than folded into setActivePath) because the two
        // aren't equivalent: this one enrolls, setActivePath only switches
        // between paths the student has already joined.
        if (pathId) {
            const updatedProfile = await StudentProfile.findOneAndUpdate(
                { userId: req.user?._id },
                { $set: { activePathId: pathId }, $addToSet: { enrolledPaths: pathId } },
                { new: true }
            );

            if (!updatedProfile) {
                errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND);
                return
            }
        }

        const studentProfile = await getStudentProfileFor(user);

        successResponse(res, { ...user, studentProfile }, "Profile Updated")
    } catch(error) {
        next(error)
    }
}

export async function updateAvatar(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        if (!req.file) {
            errorResponse(res, "No image file provided", StatusCodes.BAD_REQUEST);
            return
        }

        // Upload failures are logged in full server-side but reported generically —
        // Cloudinary's messages can name the cloud/config and shouldn't reach clients.
        let secureUrl: string
        try {
            const result = await uploadAvatar(req.file.buffer, req.user!._id.toString())
            secureUrl = result.secure_url
        } catch (uploadError) {
            console.error("Cloudinary avatar upload failed:", uploadError)
            errorResponse(
                res,
                "Image upload failed. Please try again.",
                StatusCodes.BAD_GATEWAY
            );
            return
        }

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            { $set: { avatarUrl: secureUrl } },
            { new: true }
        ).select("-passwordHash")

        if(!user) {
            errorResponse(res, "User Not Found", StatusCodes.NOT_FOUND);
            return
        }

        successResponse(res, user, "Avatar updated")
    } catch(error) {
        next(error)
    }
}

export async function setActivePath(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const { activePathId } = req.body

        const profile = await StudentProfile.findOne({ userId: req.user?._id })
        if (!profile) {
            errorResponse(res, "Student profile not found", StatusCodes.NOT_FOUND);
            return
        }

        const isEnrolled = profile.enrolledPaths.some(
            (id) => id.toString() === activePathId
        );
        if (!isEnrolled) {
            errorResponse(
                res,
                "You're not enrolled in that path yet",
                StatusCodes.BAD_REQUEST
            );
            return
        }

        profile.activePathId = activePathId
        await profile.save()

        const user = await User.findById(req.user?._id).select("-passwordHash").lean()
        const studentProfile = await getStudentProfileFor(req.user!)

        successResponse(res, { ...user, studentProfile }, "Active path switched")
    } catch(error) {
        next(error)
    }
}

export async function getLeaderboard(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Driven off StudentProfile now — it holds the xp/rank being ranked, and
    // the { academyId, xp: -1 } index covers this filter+sort directly.
    const profiles = await StudentProfile.find({ academyId: req.user?.academyId })
      .sort({ xp: -1 })
      .limit(20)
      .populate<{ userId: { _id: unknown; username: string; avatarUrl?: string; role: string } }>(
        "userId",
        "username avatarUrl role"
      )
      .lean();

    // Flattened back to the shape the leaderboard UI already expects. `_id` is
    // deliberately the *user* id — the page compares it against the logged-in
    // user to highlight their own row.
    const entries = profiles
      .filter((p) => p.userId)
      .map((p) => ({
        _id: p.userId._id,
        username: p.userId.username,
        avatarUrl: p.userId.avatarUrl,
        role: p.userId.role,
        rank: p.rank,
        xp: p.xp,
      }));

    successResponse(res, entries, "Leaderboard retrieved");
  } catch (error) {
    next(error);
  }
}