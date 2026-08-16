import { Router } from "express";
import { getMe, updateMe, getLeaderboard } from "../controllers/users.controller.js";
import { CheckAuth } from "../middleware/auth.js";
import { validateBodySchema } from "../middleware/validations.js";
import { updateProfileSchema } from "../validation/users.js";

const usersRouter = Router();

usersRouter.get("/me", CheckAuth, getMe);
usersRouter.put("/me", CheckAuth, validateBodySchema(updateProfileSchema), updateMe);
usersRouter.get("/leaderboard", CheckAuth, getLeaderboard);

export default usersRouter;