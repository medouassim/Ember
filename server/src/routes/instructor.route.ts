import { Router } from "express";
import {
  createLesson,
  updateLesson,
  deleteLesson,
} from "../controllers/instructor.controller.js";
import { CheckAuth, isInstructor } from "../middleware/auth.js";
import { validateBodySchema } from "../middleware/validations.js";
import { createLessonSchema, updateLessonSchema } from "../validation/instructor.js";

const instructorRouter = Router();

// All instructor routes require auth + isInstructor
instructorRouter.use(CheckAuth, isInstructor);

// Lesson management
instructorRouter.post("/lessons", validateBodySchema(createLessonSchema), createLesson);
instructorRouter.put("/lessons/:id", validateBodySchema(updateLessonSchema), updateLesson);
instructorRouter.delete("/lessons/:id", deleteLesson);

export default instructorRouter;