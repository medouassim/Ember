import { Router } from "express";
import { CheckAuth } from "../middleware/auth.js";
import { completeLesson, getPathProgress, getRefreshers } from "../controllers/progress.controller.js";
import { validateBodySchema, validateParamsSchema } from "../middleware/validations.js";
import { completeLessonSchema, houseParamSchema } from "../validation/progress.js";

const progressRouter = Router();

progressRouter.post("/complete", CheckAuth,validateBodySchema(completeLessonSchema), completeLesson);
progressRouter.get("/refreshers", CheckAuth, getRefreshers);
progressRouter.get("/:house", CheckAuth, validateParamsSchema(houseParamSchema),getPathProgress);
export default progressRouter