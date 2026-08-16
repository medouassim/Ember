import { Router } from "express";
import { startSession, completeSession, getStreak } from "../controllers/pomodoro.controller.js";
import { CheckAuth } from "../middleware/auth.js";
import { validateBodySchema } from "../middleware/validations.js";
import { completeSessionSchema, startSessionSchema } from "../validation/pomodoro.js";

const pomodoroRouter = Router();

pomodoroRouter.post("/start", CheckAuth, validateBodySchema(startSessionSchema),startSession);
pomodoroRouter.post("/complete", CheckAuth, validateBodySchema(completeSessionSchema),completeSession);
pomodoroRouter.get("/streak", CheckAuth, getStreak);

export default pomodoroRouter;