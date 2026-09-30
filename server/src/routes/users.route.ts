import { Router } from "express";
import { getMe, updateMe, updateAvatar, setActivePath, getLeaderboard } from "../controllers/users.controller.js";
import { CheckAuth } from "../middleware/auth.js";
import { validateBodySchema } from "../middleware/validations.js";
import { uploadAvatarImage } from "../middleware/upload.js";
import { updateProfileSchema, setActivePathSchema } from "../validation/users.js";

const usersRouter = Router();

usersRouter.get("/me", CheckAuth, getMe);
usersRouter.put("/me", CheckAuth, validateBodySchema(updateProfileSchema), updateMe);
usersRouter.post("/me/avatar", CheckAuth, uploadAvatarImage, updateAvatar);
usersRouter.put("/me/active-path", CheckAuth, validateBodySchema(setActivePathSchema), setActivePath);
usersRouter.get("/leaderboard", CheckAuth, getLeaderboard);

export default usersRouter;