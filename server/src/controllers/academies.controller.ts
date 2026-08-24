import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Academy from "../models/Academy.js";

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