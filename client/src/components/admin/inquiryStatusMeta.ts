import type { InquiryStatus } from "@/lib/hooks/useInquiries";
import { EMBER_AMBER, EMBER_TEXT_FAINT } from "@/app/components/landing/emberTheme";

export const ACCEPTED_GREEN = "#4ADE80";
export const REJECTED_RED = "#F87171";

export const STATUS_META: Record<InquiryStatus, { label: string; dot: string }> = {
  new: { label: "New", dot: EMBER_AMBER },
  accepted: { label: "Accepted", dot: ACCEPTED_GREEN },
  rejected: { label: "Rejected", dot: REJECTED_RED },
  archived: { label: "Archived", dot: EMBER_TEXT_FAINT },
};

// Falls back gracefully for stale dev data (e.g. the old "contacted" status)
// that predates this enum — never throws on an unrecognized value.
export function getStatusMeta(status: string) {
  return (
    STATUS_META[status as InquiryStatus] ?? {
      label: status,
      dot: EMBER_TEXT_FAINT,
    }
  );
}
