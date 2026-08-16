import { Router } from "express";
import { CheckAuth } from "../middleware/auth.js";
import { getLessonById, getLessonsByfloor } from "../controllers/lesson.controller.js";
import { validateParamsSchema } from "../middleware/validations.js";
import { lessonParamsSchema } from "../validation/lesson.js";

const lessonsRouter = Router()

lessonsRouter.get("/:house/:floor",CheckAuth, validateParamsSchema(lessonParamsSchema),getLessonsByfloor)
lessonsRouter.get("/:house/:floor/:id",CheckAuth,validateParamsSchema(lessonParamsSchema), getLessonById)

export default lessonsRouter