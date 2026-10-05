import { Router } from "express";
import { CheckAuth } from "../middleware/auth.js";
import { getLessonById, getLessonByIdOnly, getLessonsByfloor, submitQuiz } from "../controllers/lesson.controller.js";
import { validateBodySchema, validateParamsSchema } from "../middleware/validations.js";
import { lessonIdOnlyParamsSchema, lessonObjectIdParamsSchema, lessonParamsSchema, submitQuizSchema } from "../validation/lesson.js";

const lessonsRouter = Router()

// Registered before /:pathId/:floor so "id" isn't swallowed as a pathId param
lessonsRouter.get("/id/:id", CheckAuth, validateParamsSchema(lessonIdOnlyParamsSchema), getLessonByIdOnly)
lessonsRouter.get("/:pathId/:floor",CheckAuth, validateParamsSchema(lessonParamsSchema),getLessonsByfloor)
lessonsRouter.post("/:id/quiz/submit", CheckAuth, validateParamsSchema(lessonObjectIdParamsSchema), validateBodySchema(submitQuizSchema), submitQuiz)
lessonsRouter.get("/:pathId/:floor/:id",CheckAuth,validateParamsSchema(lessonParamsSchema), getLessonById)

export default lessonsRouter