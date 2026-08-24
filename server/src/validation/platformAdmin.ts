import { z } from "zod";

export const platformAdminLoginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

export type PlatformAdminLoginInput = z.infer<typeof platformAdminLoginSchema>;
