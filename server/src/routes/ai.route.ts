import { Router } from "express";
import { chat } from "../controllers/ai.controller.js";
import { CheckAuth } from "../middleware/auth.js";
import { aiLimiter } from "../middleware/rateLimiter.js";

const aiRouter = Router();

aiRouter.post("/chat", CheckAuth, aiLimiter,chat);

export default aiRouter;