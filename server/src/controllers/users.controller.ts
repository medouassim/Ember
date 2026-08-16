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
        const updates = req.body
        const user = await User.findByIdAndUpdate(
            req.user?._id,
            {$set: updates},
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

export async function getLeaderboard(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const users = await User.find({ academyId: req.user?.academyId })
      .select("username rank xp house avatarUrl role")
      .sort({ xp: -1 })
      .limit(20);

    successResponse(res, users, "Leaderboard retrieved");
  } catch (error) {
    next(error);
  }
}