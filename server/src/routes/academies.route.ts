import { Router } from "express";
import { getAcademies, getAcademyBySlug } from "../controllers/academies.controller.js";
import { validateParamsSchema } from "../middleware/validations.js";
import { academySlugParamsSchema } from "../validation/academies.js";

const academiesRouter = Router();

// Public routes — no auth needed, anyone can browse academies
academiesRouter.get("/", getAcademies);
academiesRouter.get("/:slug", validateParamsSchema(academySlugParamsSchema), getAcademyBySlug);

export default academiesRouter;