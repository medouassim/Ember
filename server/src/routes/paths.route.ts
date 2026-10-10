import { Router } from "express";
import { getPaths, createPath, updatePath, reorderFloorLessons } from "../controllers/paths.controller.js";
import { CheckAuth, isInstructor } from "../middleware/auth.js";
import { validateBodySchema, validateParamsSchema } from "../middleware/validations.js";
import {
  createPathSchema,
  floorOrderParamsSchema,
  floorOrderSchema,
  pathIdParamsSchema,
  updatePathSchema,
} from "../validation/paths.js";

const pathsRouter = Router();

pathsRouter.get("/", CheckAuth, getPaths);
pathsRouter.post("/", CheckAuth, isInstructor, validateBodySchema(createPathSchema), createPath);
// Creator-only (checked in the controller); owners are not instructors.
pathsRouter.put("/:id", CheckAuth, isInstructor, validateParamsSchema(pathIdParamsSchema), validateBodySchema(updatePathSchema), updatePath);
pathsRouter.put("/:id/floors/:floorId/order", CheckAuth, isInstructor, validateParamsSchema(floorOrderParamsSchema), validateBodySchema(floorOrderSchema), reorderFloorLessons);

export default pathsRouter;
