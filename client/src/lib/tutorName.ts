import type { Academy } from "@/types/Academy";

// The name the AI tutor goes by in the chat: the owner's choice once they've
// configured the tutor, otherwise "Tutor". Mirrors tutorDisplayName on the
// server, so the panel and the tutor's own replies agree.
export function tutorName(academy: Pick<Academy, "aiTutorName" | "aiTutorConfigured">): string {
  return academy.aiTutorConfigured ? academy.aiTutorName?.trim() || "Tutor" : "Tutor";
}
