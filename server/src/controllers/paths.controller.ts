import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import Path, { DEFAULT_FLOOR_NAME, type IPathDocument } from "../models/Path.js";
import Lesson from "../models/Lesson.js";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import { reconcileFloorIds } from "../lib/subdocIds.js";
import { applyFloorOrder } from "../lib/lessonOrdering.js";
import type { UpdatePathInput } from "../validation/paths.js";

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
      // Every path starts with one floor; more are added via PUT /paths/:id.
      floors: [{ name: DEFAULT_FLOOR_NAME }],
      academyId: req.user?.academyId,
      createdBy: req.user?._id,
    });

    successResponse(res, path, "Path created", StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
}

/**
 * Loads a path for editing: same academy, and only its creator — owners and
 * other instructors get the same 404/403 split as lessons.
 */
async function loadOwnPath(req: Request, res: Response): Promise<IPathDocument | null> {
  const path = await Path.findOne({ _id: req.params.id, academyId: req.user?.academyId });
  if (!path) {
    errorResponse(res, "Path not found", StatusCodes.NOT_FOUND);
    return null;
  }
  if (path.createdBy.toString() !== req.user?._id.toString()) {
    errorResponse(res, "You can only edit paths you created", StatusCodes.FORBIDDEN);
    return null;
  }
  return path;
}

export async function updatePath(req: Request, res: Response, next: NextFunction) {
  try {
    const path = await loadOwnPath(req, res);
    if (!path) return;

    const { floors, ...fields } = req.body as UpdatePathInput;

    if (floors) {
      // Matched floors keep their _id (lessons point at it); new entries get
      // fresh ids; array order is the floor order.
      const nextFloors = reconcileFloorIds(floors, path.floors);
      const kept = new Set(nextFloors.map((f) => f._id.toString()));
      const removed = path.floors.filter((f) => !kept.has(f._id.toString()));

      if (removed.length > 0) {
        const inUse = await Lesson.distinct("floorId", {
          pathId: path._id,
          floorId: { $in: removed.map((f) => f._id) },
        });
        if (inUse.length > 0) {
          const names = removed
            .filter((f) => inUse.some((id) => id.toString() === f._id.toString()))
            .map((f) => `"${f.name}"`)
            .join(", ");
          errorResponse(
            res,
            `Move or delete the lessons in ${names} before removing ${inUse.length === 1 ? "it" : "them"}`,
            StatusCodes.BAD_REQUEST
          );
          return;
        }
      }
      path.set("floors", nextFloors);
    }

    path.set(fields);
    await path.save();

    successResponse(res, path, "Path updated");
  } catch (error) {
    next(error);
  }
}

export async function reorderFloorLessons(req: Request, res: Response, next: NextFunction) {
  try {
    const path = await loadOwnPath(req, res);
    if (!path) return;

    const floorId = req.params.floorId as string;
    if (!path.floors.some((f) => f._id.toString() === floorId)) {
      errorResponse(res, "Floor not found on this path", StatusCodes.NOT_FOUND);
      return;
    }

    const { lessonIds } = req.body as { lessonIds: string[] };
    const current = await Lesson.find({ pathId: path._id, floorId }).select("_id").lean();
    const currentIds = new Set(current.map((l) => l._id.toString()));
    const requested = new Set(lessonIds);

    // Exactly the floor's lessons: no duplicates, nothing missing or extra.
    if (
      requested.size !== lessonIds.length ||
      requested.size !== currentIds.size ||
      lessonIds.some((id) => !currentIds.has(id))
    ) {
      errorResponse(
        res,
        "lessonIds must list every lesson in this floor exactly once",
        StatusCodes.BAD_REQUEST
      );
      return;
    }

    await applyFloorOrder(lessonIds);
    const lessons = await Lesson.find({ pathId: path._id, floorId })
      .sort({ order: 1 })
      .select("_id title type order");
    successResponse(res, lessons, "Floor order updated");
  } catch (error) {
    next(error);
  }
}
