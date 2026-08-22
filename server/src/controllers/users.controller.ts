import { NextFunction, Request, Response } from "express";
import User from "../models/User.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { StatusCodes } from "http-status-codes";

export async function getMe(
    req: Request,
    res: Response,
    next: NextFunction
) {
    try {
        const user = await User.findById(req.user?._id).select("-passwordHash");
        if(!user) {
            errorResponse(res, "User Not Found", StatusCodes.NOT_FOUND);
            return;
        }
        successResponse(res, user, "User Retrieved")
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
        const { pathId, ...rest } = req.body

        const user = await User.findByIdAndUpdate(
            req.user?._id,
            pathId
                ? { $set: { ...rest, activePathId: pathId }, $addToSet: { enrolledPaths: pathId } }
                : { $set: rest },
            {new: true}
        ).select("-passwordHash")

        if(!user) {
            errorResponse(res, "User Not Found", StatusCodes.NOT_FOUND);
            return
        }
        successResponse(res, user, "Profile Updated")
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

        const currentUser = await User.findById(req.user?._id)
        if (!currentUser) {
            errorResponse(res, "User Not Found", StatusCodes.NOT_FOUND);
            return
        }

        const isEnrolled = currentUser.enrolledPaths.some(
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

        currentUser.activePathId = activePathId
        await currentUser.save()

        const user = await User.findById(req.user?._id).select("-passwordHash")
        successResponse(res, user, "Active path switched")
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
    const users = await User.find({ academyId: req.user?.academyId })
      .select("username rank xp enrolledPaths activePathId avatarUrl role")
      .sort({ xp: -1 })
      .limit(20);

    successResponse(res, users, "Leaderboard retrieved");
  } catch (error) {
    next(error);
  }
}