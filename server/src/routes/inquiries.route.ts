import { Router } from "express";
import { createInquiry } from "../controllers/inquiries.controller.js";
import { validateBodySchema } from "../middleware/validations.js";
import { createInquirySchema } from "../validation/inquiries.js";
import { inquiryLimiter } from "../middleware/rateLimiter.js";

const inquiriesRouter = Router();

// Public route — no auth needed, anyone can book an academy
inquiriesRouter.post("/", inquiryLimiter, validateBodySchema(createInquirySchema), createInquiry);

export default inquiriesRouter;
