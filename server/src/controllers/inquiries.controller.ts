import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Inquiry from "../models/Inquiry.js";
import { successResponse } from "../utils/responseFormatter.js";

export async function createInquiry(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const inquiry = await Inquiry.create(req.body);

    // Only echo back what the submitter already typed — this is a public
    // endpoint, so there's nothing to gain from returning the stored document.
    successResponse(
      res,
      { name: inquiry.name, academyName: inquiry.academyName },
      "Inquiry received",
      StatusCodes.CREATED
    );
  } catch (error) {
    next(error);
  }
}
