import { Router } from "express";
import { getPaths, createPath } from "../controllers/paths.controller.js";
import { CheckAuth, isInstructor } from "../middleware/auth.js";
import { validateBodySchema } from "../middleware/validations.js";
import { createPathSchema } from "../validation/paths.js";

const pathsRouter = Router();

pathsRouter.get("/", CheckAuth, getPaths);
pathsRouter.post("/", CheckAuth, isInstructor, validateBodySchema(createPathSchema), createPath);

export default pathsRouter;
