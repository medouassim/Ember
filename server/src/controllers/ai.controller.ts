import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { errorResponse, successResponse } from "../utils/responseFormatter.js";
import groq, { TUTOR_MODEL } from "../config/groq.js";
import Academy from "../models/Academy.js";
import { buildTutorPrompt, tutorDisplayName } from "../lib/buildTutorPrompt.js";

export async function chat(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { message, context, history } = req.body;

    if (!message) {
      errorResponse(res, "Message is required", StatusCodes.BAD_REQUEST);
      return;
    }

    // The tutor's personality is per-academy, so it's loaded per request
    // rather than baked into a module-level constant.
    const academy = await Academy.findById(req.user?.academyId);

    if (!academy) {
      errorResponse(res, "Academy not found", StatusCodes.NOT_FOUND);
      return;
    }

    const tutorName = tutorDisplayName(academy);

    // The stored type "quiz" is called a "checkpoint" everywhere students
    // see it — say the same to the model so the tutor uses that word too.
    const lessonType =
      context?.lessonType === "quiz" ? "checkpoint" : context?.lessonType;

    // The client sends the floor's name (e.g. "Basics"). It's free text from
    // the request, so it's trimmed and capped at the floor-name limit (60)
    // before going into the system prompt.
    const floorName =
      typeof context?.floor === "string" && context.floor.trim()
        ? context.floor.trim().slice(0, 60)
        : "unknown";

    // Build context-aware system prompt
    const systemPrompt = `${buildTutorPrompt(academy)}
CURRENT LESSON CONTEXT:
- Path (House): ${context?.house || "unknown"}
- Floor: ${floorName}
- Lesson: ${context?.lessonTitle || "unknown"}
- Lesson Type: ${lessonType || "unknown"}
- Hints used: ${context?.hintsUsed ?? 0}
- Attempts: ${context?.attempts ?? 0}
`;

    const response = await groq.chat.completions.create({
      model: TUTOR_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        ...(history || []),
        { role: "user", content: message },
      ],
      max_tokens: 300,
      temperature: 0.7,
    });

    const reply = response.choices[0]?.message?.content;

    if (!reply) {
      errorResponse(res, `${tutorName} didn't respond`, StatusCodes.INTERNAL_SERVER_ERROR);
      return;
    }

    successResponse(res, { reply }, `${tutorName} responded`);
  } catch (error) {
    next(error);
  }
}
