import { Router } from "express";
import { CheckAuth } from "../middleware/auth.js";
import { getLessonById, getLessonByIdOnly, submitQuiz } from "../controllers/lesson.controller.js";
import { getWrittenResult, submitWritten } from "../controllers/written.controller.js";
import { validateBodySchema, validateParamsSchema } from "../middleware/validations.js";
import { writtenSubmitLimiter } from "../middleware/rateLimiter.js";
import { lessonByFloorParamsSchema, lessonIdOnlyParamsSchema, lessonObjectIdParamsSchema, submitQuizSchema, submitWrittenSchema } from "../validation/lesson.js";

const lessonsRouter = Router()

// Registered before /:pathId/:floorId/:id so "id" isn't swallowed as a pathId param
lessonsRouter.get("/id/:id", CheckAuth, validateParamsSchema(lessonIdOnlyParamsSchema), getLessonByIdOnly)
lessonsRouter.post("/:id/quiz/submit", CheckAuth, validateParamsSchema(lessonObjectIdParamsSchema), validateBodySchema(submitQuizSchema), submitQuiz)
lessonsRouter.post("/:id/written/submit", CheckAuth, writtenSubmitLimiter, validateParamsSchema(lessonObjectIdParamsSchema), validateBodySchema(submitWrittenSchema), submitWritten)
// Must stay above /:pathId/:floorId/:id, which would otherwise match it.
lessonsRouter.get("/:id/written/result", CheckAuth, validateParamsSchema(lessonObjectIdParamsSchema), getWrittenResult)
lessonsRouter.get("/:pathId/:floorId/:id", CheckAuth, validateParamsSchema(lessonByFloorParamsSchema), getLessonById)

export default lessonsRouter