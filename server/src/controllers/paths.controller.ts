import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Path from "../models/Path.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";

export async function getPaths(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const paths = await Path.find({ academyId: req.user?.academyId }).sort({
      createdAt: 1,
    });

    successResponse(res, paths, "Paths retrieved");
  } catch (error) {
    next(error);
  }
}

export async function createPath(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const existingPath = await Path.findOne({
      academyId: req.user?.academyId,
      slug: req.body.slug,
    });
    if (existingPath) {
      errorResponse(
        res,
        "A path with that slug already exists",
        StatusCodes.CONFLICT
      );
      return;
    }

    const path = await Path.create({
      ...req.body,
      academyId: req.user?.academyId,
      createdBy: req.user?._id,
    });

    successResponse(res, path, "Path created", StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
}
