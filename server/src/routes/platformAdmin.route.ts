import { Router } from "express";
import {
  checkPlatformAdmin,
  loginPlatformAdmin,
} from "../controllers/platformAdmin.controller.js";
import {
  acceptInquiry,
  deleteInquiry,
  getInquiries,
  updateInquiryStatus,
} from "../controllers/inquiries.controller.js";
import { getAcademiesForAdmin } from "../controllers/academies.controller.js";
import { platformAdminAuth } from "../middleware/platformAdminAuth.js";
import {
  validateBodySchema,
  validateParamsSchema,
} from "../middleware/validations.js";
import { platformAdminLoginSchema } from "../validation/platformAdmin.js";
import {
  inquiryIdParamsSchema,
  updateInquiryStatusSchema,
} from "../validation/inquiries.js";
import { authLimiter } from "../middleware/rateLimiter.js";

const platformAdminRouter = Router();

platformAdminRouter.post(
  "/login",
  authLimiter,
  validateBodySchema(platformAdminLoginSchema),
  loginPlatformAdmin,
);
platformAdminRouter.get("/me", platformAdminAuth, checkPlatformAdmin);

platformAdminRouter.get("/academies", platformAdminAuth, getAcademiesForAdmin);
platformAdminRouter.get("/inquiries", platformAdminAuth, getInquiries);
platformAdminRouter.patch(
  "/inquiries/:id",
  platformAdminAuth,
  validateParamsSchema(inquiryIdParamsSchema),
  validateBodySchema(updateInquiryStatusSchema),
  updateInquiryStatus,
);
platformAdminRouter.post(
  "/inquiries/:id/accept",
  platformAdminAuth,
  validateParamsSchema(inquiryIdParamsSchema),
  acceptInquiry,
);
platformAdminRouter.delete(
  "/inquiries/:id",
  platformAdminAuth,
  validateParamsSchema(inquiryIdParamsSchema),
  deleteInquiry,
);

export default platformAdminRouter;
