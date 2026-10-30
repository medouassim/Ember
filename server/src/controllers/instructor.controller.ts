import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Lesson from "../models/Lesson.js";
import Path from "../models/Path.js";
import User from "../models/User.js";
import Academy from "../models/Academy.js";
import bcrypt from "bcryptjs";
import { sendEmail } from "../config/resend.js";
import { instructorInviteEmail } from "../emails/templates.js";
import { buildLessonSlug } from "../lib/lessonSlug.js";
import { reconcileQuizIds, reconcileWrittenIds } from "../lib/subdocIds.js";
import { nextOrderInFloor, renumberFloor } from "../lib/lessonOrdering.js";
import type { ILessonDocument } from "../models/Lesson.js";

const MAX_SLUG_ATTEMPTS = 10;

// Mongo duplicate-key error (E11000), optionally narrowed to one indexed field.
function isDuplicateKeyError(err: unknown, field?: string): boolean {
  if (typeof err !== "object" || err === null) return false;
  const { code, keyPattern } = err as { code?: unknown; keyPattern?: Record<string, unknown> };
  if (code !== 11000) return false;
  return field === undefined || keyPattern?.[field] !== undefined;
}

// ── Lesson Management ─────────────────────────────────────────────

export async function createLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    // Scoping by academyId too means a pathId from another academy 404s
    // the same way a nonexistent one does — no cross-academy enumeration.
    const path = await Path.findOne({
      _id: req.body.pathId,
      academyId: req.user?.academyId,
    });

    if (!path) {
      errorResponse(res, "Path not found", StatusCodes.NOT_FOUND);
      return;
    }

    if (path.createdBy.toString() !== req.user?._id.toString()) {
      errorResponse(
        res,
        "You can only add lessons to paths you created",
        StatusCodes.FORBIDDEN
      );
      return;
    }

    // Floor: the requested one (must be on this path) or the path's first.
    const floor = req.body.floorId
      ? path.floors.find((f) => f._id.toString() === req.body.floorId)
      : path.floors[0];
    if (!floor) {
      errorResponse(
        res,
        req.body.floorId ? "That floor isn't on this path" : "This path has no floors yet",
        StatusCodes.BAD_REQUEST
      );
      return;
    }
    const floorRef = { pathId: path._id, floorId: floor._id };

    // New lesson: no existing items, so any client-sent _ids are replaced.
    // Appended at the end of the floor; order is server-managed.
    const body = {
      ...req.body,
      floorId: floor._id,
      order: await nextOrderInFloor(floorRef),
      ...(req.body.quiz ? { quiz: reconcileQuizIds(req.body.quiz) } : {}),
      ...(req.body.written ? { written: reconcileWrittenIds(req.body.written) } : {}),
    };

    // No pre-check-then-insert (racy): try the slug and let the
    // { academyId, mdxSlug } unique index decide, suffixing -2, -3, ... on
    // collision.
    const baseSlug = buildLessonSlug({ pathSlug: path.slug, title: req.body.title });

    let lesson: ILessonDocument | null = null;
    for (let attempt = 1; attempt <= MAX_SLUG_ATTEMPTS && !lesson; attempt++) {
      try {
        lesson = await Lesson.create({
          ...body,
          mdxSlug: attempt === 1 ? baseSlug : `${baseSlug}-${attempt}`,
          academyId: req.user?.academyId,
          createdBy: req.user?._id,
        });
      } catch (err) {
        if (isDuplicateKeyError(err, "mdxSlug")) continue;
        if (isDuplicateKeyError(err)) {
          errorResponse(res, "A lesson like this already exists", StatusCodes.CONFLICT);
          return;
        }
        throw err;
      }
    }

    if (!lesson) {
      errorResponse(
        res,
        "Too many lessons with this title on this path — try a different title",
        StatusCodes.CONFLICT
      );
      return;
    }

    // Two concurrent appends can compute the same order; normalise to 1..n
    // (ties break by createdAt).
    await renumberFloor(floorRef);
    const created = await Lesson.findById(lesson._id);

    successResponse(res, created, "Lesson created", StatusCodes.CREATED);
  } catch (error) {
    next(error);
  }
}

export async function updateLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    // Instructors may only touch lessons they created.
    const scope = {
      _id: id,
      academyId: req.user?.academyId,
      createdBy: req.user?._id,
    };

    // Turning a lesson into a quiz or written lesson needs its questions to
    // go with it. Lessons already of that type (incl. legacy question-less
    // quizzes) stay editable without resending them.
    const switchRules = [
      { type: "quiz", field: "quiz", message: "A checkpoint lesson requires questions" },
      { type: "written", field: "written", message: "A written lesson requires questions" },
    ] as const;
    const rule = switchRules.find(
      (r) => req.body.type === r.type && req.body[r.field] === undefined
    );

    // The stored lesson is needed for the type-switch rule, to keep
    // question/choice IDs stable across edits, and to move between floors.
    const needsExisting =
      rule || req.body.quiz !== undefined || req.body.written !== undefined || req.body.floorId !== undefined;
    const existing = needsExisting
      ? await Lesson.findOne(scope).select("type quiz written pathId floorId")
      : null;
    if (needsExisting && !existing) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }
    if (rule && existing?.type !== rule.type) {
      errorResponse(res, rule.message, StatusCodes.BAD_REQUEST);
      return;
    }

    // Moving to another floor of the same path: append at the end of the
    // target floor; both floors are renumbered after the write.
    let move: { from: string; to: string } | null = null;
    let moveOrder: number | undefined;
    if (existing && req.body.floorId && existing.floorId.toString() !== req.body.floorId) {
      const path = await Path.findById(existing.pathId).select("floors");
      if (!path?.floors.some((f) => f._id.toString() === req.body.floorId)) {
        errorResponse(res, "That floor isn't on this lesson's path", StatusCodes.BAD_REQUEST);
        return;
      }
      move = { from: existing.floorId.toString(), to: req.body.floorId };
      moveOrder = await nextOrderInFloor({ pathId: existing.pathId, floorId: req.body.floorId });
    }

    const update = {
      ...req.body,
      ...(moveOrder !== undefined ? { order: moveOrder } : {}),
      ...(req.body.quiz ? { quiz: reconcileQuizIds(req.body.quiz, existing?.quiz) } : {}),
      ...(req.body.written ? { written: reconcileWrittenIds(req.body.written, existing?.written) } : {}),
    };

    const lesson = await Lesson.findOneAndUpdate(
      scope,
      { $set: update },
      { returnDocument: "after" }
    );

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    if (move) {
      await renumberFloor({ pathId: lesson.pathId, floorId: move.from });
      await renumberFloor({ pathId: lesson.pathId, floorId: move.to });
    }
    const updated = move ? await Lesson.findById(lesson._id) : lesson;

    successResponse(res, updated, "Lesson updated");
  } catch (error) {
    next(error);
  }
}

export async function deleteLesson(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    // Instructors may only touch lessons they created.
    const scope = {
      _id: id,
      academyId: req.user?.academyId,
      createdBy: req.user?._id,
    };

    const lesson = await Lesson.findOneAndDelete(scope);

    if (!lesson) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }

    // Close the gap so the floor stays contiguous 1..n.
    await renumberFloor({ pathId: lesson.pathId, floorId: lesson.floorId });

    successResponse(res, null, "Lesson deleted");
  } catch (error) {
    next(error);
  }
}

export async function getMyLessons(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const lessons = await Lesson.find({
      academyId: req.user?.academyId,
      createdBy: req.user?._id,
    });

    // Attach { _id, name, position } of each lesson's floor, and sort by
    // path, floor position, then order within the floor.
    const paths = await Path.find({ _id: { $in: [...new Set(lessons.map((l) => l.pathId.toString()))] } })
      .select("floors");
    const floorById = new Map(
      paths.flatMap((p) =>
        p.floors.map((f, index) => [f._id.toString(), { _id: f._id, name: f.name, position: index + 1 }] as const)
      )
    );

    const withFloors = lessons
      .map((lesson) => ({ ...lesson.toObject(), floor: floorById.get(lesson.floorId?.toString()) ?? null }))
      .sort(
        (a, b) =>
          a.pathId.toString().localeCompare(b.pathId.toString()) ||
          (a.floor?.position ?? Infinity) - (b.floor?.position ?? Infinity) ||
          a.order - b.order
      );

    successResponse(res, withFloors, "Lessons retrieved");
  } catch (error) {
    next(error);
  }
}
export async function createInstructor(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      errorResponse(
        res,
        "username, email, and password are required",
        StatusCodes.BAD_REQUEST
      );
      return;
    }

    // Scoped to the owner's academy — the same email may already be an
    // instructor elsewhere, which is fine under per-academy identity.
    const existingUser = await User.findOne({
      academyId: req.user?.academyId,
      $or: [{ email }, { username }],
    });
    if (existingUser) {
      errorResponse(
        res,
        "username or email already in use for this academy",
        StatusCodes.CONFLICT
      );
      return;
    }

    // The invite names the owner's academy and links to its own login page.
    const academy = await Academy.findById(req.user?.academyId).select("name slug");
    if (!academy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const instructor = await User.create({
      username,
      email,
      passwordHash,
      role: "instructor",
      academyId: req.user?.academyId, // same academy as the owner creating them
    });
    await sendEmail({
      to: email,
      ...instructorInviteEmail({
        username,
        email,
        password,
        academyName: academy.name,
        academySlug: academy.slug,
      }),
    });

    const userObj = instructor.toObject() as unknown as Record<string, unknown>;
    delete userObj.passwordHash;
    
    successResponse(res, userObj, "Instructor account created", StatusCodes.CREATED);
    
  } catch (error) {
    next(error);
  }
}