import { Router } from "express";
import { getAcademies, getAcademyBySlug, getAcademyOverview, updateAcademySettings } from "../controllers/academies.controller.js";
import { validateParamsSchema, validateBodySchema } from "../middleware/validations.js";
import { academySlugParamsSchema, updateAcademySettingsSchema } from "../validation/academies.js";
import { CheckAuth, isOwner } from "../middleware/auth.js";

const academiesRouter = Router();

// Public routes — no auth needed, anyone can browse academies
academiesRouter.get("/", getAcademies);
// Registered before "/:slug" so "overview" isn't swallowed as a slug param
academiesRouter.get("/overview", CheckAuth, isOwner, getAcademyOverview);
academiesRouter.get("/:slug", validateParamsSchema(academySlugParamsSchema), getAcademyBySlug);
academiesRouter.put("/settings", CheckAuth, isOwner, validateBodySchema(updateAcademySettingsSchema), updateAcademySettings);
export default academiesRouter;