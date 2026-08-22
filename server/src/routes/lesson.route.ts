import { Router } from "express";
import { CheckAuth } from "../middleware/auth.js";
import { getLessonById, getLessonByIdOnly, getLessonsByfloor } from "../controllers/lesson.controller.js";
import { validateParamsSchema } from "../middleware/validations.js";
import { lessonIdOnlyParamsSchema, lessonParamsSchema } from "../validation/lesson.js";

const lessonsRouter = Router()

// Registered before /:pathId/:floor so "id" isn't swallowed as a pathId param
lessonsRouter.get("/id/:id", CheckAuth, validateParamsSchema(lessonIdOnlyParamsSchema), getLessonByIdOnly)
lessonsRouter.get("/:pathId/:floor",CheckAuth, validateParamsSchema(lessonParamsSchema),getLessonsByfloor)
lessonsRouter.get("/:pathId/:floor/:id",CheckAuth,validateParamsSchema(lessonParamsSchema), getLessonById)

export default lessonsRouter