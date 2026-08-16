import { Router } from "express";
import { checkUser, login, register } from "../controllers/auth.controller.js";
import { CheckAuth } from "../middleware/auth.js";
import { validateBodySchema } from "../middleware/validations.js";
import { loginSchema, registerSchema } from "../validation/auth.js";
import { authLimiter } from "../middleware/rateLimiter.js";
const authRouter = Router();

authRouter.get("/", CheckAuth, checkUser);
authRouter.post("/register",authLimiter, validateBodySchema(registerSchema), register);
authRouter.post("/login",authLimiter, validateBodySchema(loginSchema), login);

export default authRouter;