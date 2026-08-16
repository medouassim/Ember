import { Router } from "express";
import { runCode } from "../controllers/code.controller.js";
import { CheckAuth } from "../middleware/auth.js";

const codeRouter = Router();

codeRouter.post("/run", CheckAuth, runCode);

export default codeRouter;