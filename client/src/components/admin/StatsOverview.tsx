"use client";

import { useInquiries } from "@/lib/hooks/useInquiries";
import { useAdminAcademies } from "@/lib/hooks/useAdminAcademies";
import { Building2, CheckCircle2, Inbox, Layers3, XCircle } from "lucide-react";
import { ACCEPTED_GREEN, REJECTED_RED } from "./inquiryStatusMeta";
import {
  EMBER_AMBER,
  EMBER_BORDER,
  EMBER_SURFACE_DEEP,
  EMBER_TEXT_FAINT,
  EMBER_TEXT_MUTED,
} from "@/components/ember/emberTheme";

function StatTile({
  label,
  value,
  accent,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  accent?: string;
  icon: typeof Inbox;
}) {
  return (
    <div
      className="group relative overflow-hidden rounded-2xl border px-5 py-5 transition-all duration-300 hover:-translate-y-0.5"
      style={{ borderColor: EMBER_BORDER, background: EMBER_SURFACE_DEEP }}
    >
      <div className="absolute -right-5 -top-5 h-16 w-16 rounded-full opacity-20 blur-2xl" style={{ background: accent || EMBER_AMBER }} />
      <div className="relative flex items-start justify-between gap-3"><div><p className="text-3xl font-bold tracking-tight" style={{ color: accent || "#FFFFFF" }}>{value}</p><p className="text-xs mt-1" style={{ color: EMBER_TEXT_FAINT }}>{label}</p></div><div className="grid h-9 w-9 place-items-center rounded-xl" style={{ background: `${accent || EMBER_AMBER}18`, color: accent || EMBER_AMBER }}><Icon size={17} /></div></div>
    </div>
  );
}

export default function StatsOverview() {
  // No filters = fetch every inquiry, unfiltered — shares its cache entry
  // with DirectorySection's identical unfiltered call.
  const { data: inquiries, isLoading: inquiriesLoading } = useInquiries();
  const { data: academies, isLoading: academiesLoading } = useAdminAcademies();

  const total = inquiries?.length ?? 0;
  const newCount = inquiries?.filter((i) => i.status === "new").length ?? 0;
  const acceptedCount =
    inquiries?.filter((i) => i.status === "accepted").length ?? 0;
  const rejectedCount =
    inquiries?.filter((i) => i.status === "rejected").length ?? 0;
  const archivedCount =
    inquiries?.filter((i) => i.status === "archived").length ?? 0;

  return (
    <section className="mb-10">
      <h2 className="text-sm font-semibold mb-4" style={{ color: EMBER_TEXT_MUTED }}>Overview</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatTile label="Total inquiries" value={inquiriesLoading ? "…" : total} icon={Inbox} />
        <StatTile
          label="New"
          value={inquiriesLoading ? "…" : newCount}
          accent={EMBER_AMBER}
          icon={Layers3}
        />
        <StatTile
          label="Accepted"
          value={inquiriesLoading ? "…" : acceptedCount}
          accent={ACCEPTED_GREEN}
          icon={CheckCircle2}
        />
        <StatTile
          label="Rejected"
          value={inquiriesLoading ? "…" : rejectedCount}
          accent={REJECTED_RED}
          icon={XCircle}
        />
        <StatTile label="Archived" value={inquiriesLoading ? "…" : archivedCount} icon={Layers3} />
        <StatTile
          label="Academies on Ember"
          value={academiesLoading ? "…" : academies?.length ?? 0}
          icon={Building2}
        />
      </div>
    </section>
  );
}
