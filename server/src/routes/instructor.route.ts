import { Router } from "express";
import {
  createLesson,
  updateLesson,
  deleteLesson,
  getMyLessons,
  createInstructor,
} from "../controllers/instructor.controller.js";
import { CheckAuth, isInstructor, isOwner } from "../middleware/auth.js";
import { validateBodySchema } from "../middleware/validations.js";
import { createLessonSchema, updateLessonSchema, createInstructorSchema } from "../validation/instructor.js";

const instructorRouter = Router();

// Owner-only — registered ahead of the instructor-only gate below so it
// isn't also required to pass isInstructor (an owner is never an instructor).
instructorRouter.post("/create-instructor", CheckAuth, isOwner, validateBodySchema(createInstructorSchema), createInstructor);

instructorRouter.use(CheckAuth, isInstructor);

instructorRouter.get("/lessons", getMyLessons);
instructorRouter.post("/lessons", validateBodySchema(createLessonSchema), createLesson);
instructorRouter.put("/lessons/:id", validateBodySchema(updateLessonSchema), updateLesson);
instructorRouter.delete("/lessons/:id", deleteLesson);

export default instructorRouter;