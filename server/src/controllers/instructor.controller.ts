import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import Lesson from "../models/Lesson.js";
import Path from "../models/Path.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import { sendEmail } from "../config/resend.js";
import { buildLessonSlug } from "../lib/lessonSlug.js";
import { reconcileQuizIds, reconcileWrittenIds } from "../lib/subdocIds.js";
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

    // No pre-check-then-insert (racy): try the slug and let the
    // { academyId, mdxSlug } unique index decide, suffixing -2, -3, ... on
    // collision.
    // New lesson: no existing items, so any client-sent _ids are replaced.
    const body = {
      ...req.body,
      ...(req.body.quiz ? { quiz: reconcileQuizIds(req.body.quiz) } : {}),
      ...(req.body.written ? { written: reconcileWrittenIds(req.body.written) } : {}),
    };

    const baseSlug = buildLessonSlug({
      pathSlug: path.slug,
      floor: req.body.floor,
      order: req.body.order,
      title: req.body.title,
    });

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
        "Too many similar lessons on this floor — try a different title or order",
        StatusCodes.CONFLICT
      );
      return;
    }

    successResponse(res, lesson, "Lesson created", StatusCodes.CREATED);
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

    // The stored lesson is needed for the type-switch rule and to keep
    // question/choice IDs stable across edits.
    const needsExisting = rule || req.body.quiz !== undefined || req.body.written !== undefined;
    const existing = needsExisting
      ? await Lesson.findOne(scope).select("type quiz written")
      : null;
    if (needsExisting && !existing) {
      errorResponse(res, "Lesson not found", StatusCodes.NOT_FOUND);
      return;
    }
    if (rule && existing?.type !== rule.type) {
      errorResponse(res, rule.message, StatusCodes.BAD_REQUEST);
      return;
    }

    const update = {
      ...req.body,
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

    successResponse(res, lesson, "Lesson updated");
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
    }).sort({ floor: 1, order: 1 });

    successResponse(res, lessons, "Lessons retrieved");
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
      subject: "You've been invited to teach on COOD",
      html: `
        <h1>Welcome to COOD, ${username}!</h1>
        <p>Your instructor account has been created. Here are your login details:</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Password:</strong> ${password}</p>
        <p>Log in here: <a href="http://localhost:3001/academies/cood/login">COOD Login</a></p>
      `,
    });

    const userObj = instructor.toObject() as unknown as Record<string, unknown>;
    delete userObj.passwordHash;
    
    successResponse(res, userObj, "Instructor account created", StatusCodes.CREATED);
    
  } catch (error) {
    next(error);
  }
}