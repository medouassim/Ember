import { Router } from "express";
import { CheckAuth } from "../middleware/auth.js";
import { completeLesson, getPathProgress, getRefreshers } from "../controllers/progress.controller.js";
import { validateBodySchema, validateParamsSchema } from "../middleware/validations.js";
import { completeLessonSchema, pathIdParamSchema } from "../validation/progress.js";

const progressRouter = Router();

progressRouter.post("/complete", CheckAuth,validateBodySchema(completeLessonSchema), completeLesson);
progressRouter.get("/refreshers", CheckAuth, getRefreshers);
progressRouter.get("/:pathId", CheckAuth, validateParamsSchema(pathIdParamSchema),getPathProgress);
export default progressRouter