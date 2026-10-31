import { Router } from "express";
import { getAcademies, getAcademyBySlug, getAcademyOverview, getPublicAcademyPaths, removeHeroBackgroundImage, updateAcademySettings, uploadHeroBackgroundImage } from "../controllers/academies.controller.js";
import { uploadHeroBackgroundImage as parseHeroBackgroundUpload } from "../middleware/upload.js";
import { validateParamsSchema, validateBodySchema } from "../middleware/validations.js";
import { academySlugParamsSchema, updateAcademySettingsSchema } from "../validation/academies.js";
import { CheckAuth, isOwner } from "../middleware/auth.js";

const academiesRouter = Router();

// Public routes — no auth needed, anyone can browse academies
academiesRouter.get("/", getAcademies);
// Registered before "/:slug" so "overview" isn't swallowed as a slug param
academiesRouter.get("/overview", CheckAuth, isOwner, getAcademyOverview);
academiesRouter.get("/:slug", validateParamsSchema(academySlugParamsSchema), getAcademyBySlug);
academiesRouter.get("/:slug/paths", validateParamsSchema(academySlugParamsSchema), getPublicAcademyPaths);
academiesRouter.put("/settings", CheckAuth, isOwner, validateBodySchema(updateAcademySettingsSchema), updateAcademySettings);
academiesRouter.post("/settings/hero-background", CheckAuth, isOwner, parseHeroBackgroundUpload, uploadHeroBackgroundImage);
academiesRouter.delete("/settings/hero-background", CheckAuth, isOwner, removeHeroBackgroundImage);
export default academiesRouter;