import { z } from "zod/v4";

export const startSessionSchema = z.object({
  duration: z.number().min(1).max(120).optional(),
  lessonId: z.string().optional(),
});

export const completeSessionSchema = z.object({
  sessionId: z.string().min(1, "sessionId is required"),
});

export type StartSessionInput = z.infer<typeof startSessionSchema>;
export type CompleteSessionInput = z.infer<typeof completeSessionSchema>;