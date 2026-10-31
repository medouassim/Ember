"use client";

import { useMemo, useState } from "react";
import axios from "axios";
import {
  ArrowDownUp,
  Archive,
  Building2,
  Check,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Mail,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useAdminAcademies, type AdminAcademy as Academy } from "@/lib/hooks/useAdminAcademies";
import {
  useInquiries,
  useUpdateInquiryStatus,
  useAcceptInquiry,
  useDeleteInquiry,
  type AcceptInquiryResult,
  type Inquiry,
  type InquiryStatus,
} from "@/lib/hooks/useInquiries";
import { getStatusMeta } from "./inquiryStatusMeta";
import AcceptedAcademyModal from "./AcceptedAcademyModal";
import {
  EMBER_AMBER,
  EMBER_BORDER,
  EMBER_DEEP,
  EMBER_SURFACE_DEEP,
  EMBER_TEXT_FAINT,
  EMBER_TEXT_MUTED,
} from "@/components/ember/emberTheme";

const ACTIVE_GREEN = "#4ADE80";
const COLUMN_COUNT = 7;

type CombinedRow =
  | { type: "academy"; id: string; date: string; academy: Academy }
  | { type: "inquiry"; id: string; date: string; inquiry: Inquiry };

type FilterTab = "all" | "academies" | InquiryStatus;

const TABS: { key: FilterTab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "academies", label: "Academies" },
  { key: "new", label: "New Inquiries" },
  { key: "accepted", label: "Accepted" },
  { key: "rejected", label: "Rejected" },
  { key: "archived", label: "Archived" },
];

function ownerUsername(academy: Academy): string {
  return typeof academy.ownerId === "object" && academy.ownerId
    ? academy.ownerId.username
    : "—";
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function matchesSearch(row: CombinedRow, query: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();

  if (row.type === "academy") {
    return (
      row.academy.name.toLowerCase().includes(q) ||
      row.academy.slug.toLowerCase().includes(q) ||
      ownerUsername(row.academy).toLowerCase().includes(q)
    );
  }

  const i = row.inquiry;
  return (
    i.name.toLowerCase().includes(q) ||
    i.email.toLowerCase().includes(q) ||
    i.academyName.toLowerCase().includes(q)
  );
}

function TypeBadge({ type }: { type: "academy" | "inquiry" }) {
  const Icon = type === "academy" ? Building2 : Mail;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs font-medium px-2 py-1 rounded-full"
      style={{ background: "rgba(255,255,255,0.06)", color: EMBER_TEXT_MUTED }}
    >
      <Icon size={12} />
      {type === "academy" ? "Academy" : "Inquiry"}
    </span>
  );
}

function ActionButton({
  onClick,
  disabled,
  title,
  color,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  title: string;
  color: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="p-1.5 rounded-md border transition-colors disabled:opacity-40 hover:bg-white/5"
      style={{ borderColor: EMBER_BORDER, color }}
    >
      {children}
    </button>
  );
}

function ExpandToggle({
  expanded,
  onClick,
}: {
  expanded: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title="Details"
      className="p-1.5 rounded-md border transition-colors hover:bg-white/5"
      style={{ borderColor: EMBER_BORDER, color: EMBER_TEXT_MUTED }}
    >
      {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
    </button>
  );
}

function AcademyRow({ academy, isLast }: { academy: Academy; isLast: boolean }) {
  const [expanded, setExpanded] = useState(false);
  const rowBorderClass = isLast && !expanded ? "" : "border-b";
  const createdFull = new Date(academy.createdAt).toLocaleString();

  return (
    <>
      <tr className={rowBorderClass} style={{ borderColor: EMBER_BORDER }}>
        <td className="px-4 py-3 whitespace-nowrap">
          <TypeBadge type="academy" />
        </td>
        <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
          {academy.name}
        </td>
        <td className="px-4 py-3 text-sm whitespace-nowrap" style={{ color: EMBER_TEXT_MUTED }}>
          {ownerUsername(academy)}
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
          <span
            className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full capitalize"
            style={{ background: "rgba(255,94,26,0.14)", color: EMBER_AMBER }}
          >
            {academy.pathName}
          </span>
        </td>
        <td className="px-4 py-3 text-sm whitespace-nowrap" style={{ color: EMBER_TEXT_FAINT }}>
          {formatDate(academy.createdAt)}
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: EMBER_TEXT_MUTED }}>
            <span className="inline-block w-1.5 h-1.5 rounded-full" style={{ background: ACTIVE_GREEN }} />
            Active
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex justify-end gap-1.5">
            <a
              href={`/academies/${academy.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 rounded-md border transition-colors hover:bg-white/5"
              style={{ borderColor: EMBER_BORDER, color: EMBER_TEXT_MUTED }}
              title={`Visit /academies/${academy.slug}`}
            >
              <ExternalLink size={14} />
            </a>
            <ExpandToggle expanded={expanded} onClick={() => setExpanded((e) => !e)} />
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className={isLast ? "" : "border-b"} style={{ borderColor: EMBER_BORDER }}>
          <td
            colSpan={COLUMN_COUNT}
            className="px-4 py-3 text-sm"
            style={{ color: EMBER_TEXT_MUTED, background: "rgba(255,255,255,0.02)" }}
          >
            <div className="flex flex-wrap gap-x-8 gap-y-1">
              <span><strong className="text-white font-medium">Owner:</strong> {ownerUsername(academy)}</span>
              <span><strong className="text-white font-medium">Slug:</strong> {academy.slug}</span>
              <span><strong className="text-white font-medium">Plan:</strong> {academy.plan}</span>
              <span><strong className="text-white font-medium">Created:</strong> {createdFull}</span>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

function InquiryRow({
  inquiry,
  isLast,
  academySlugById,
  onAccepted,
}: {
  inquiry: Inquiry;
  isLast: boolean;
  academySlugById: Map<string, string>;
  onAccepted: (result: AcceptInquiryResult) => void;
}) {
  const updateStatus = useUpdateInquiryStatus();
  const acceptInquiry = useAcceptInquiry();
  const deleteInquiry = useDeleteInquiry();
  const [expanded, setExpanded] = useState(false);

  const isNew = inquiry.status === "new";
  const isArchived = inquiry.status === "archived";
  const hasDetails = !!inquiry.message || !!inquiry.phone;
  const resultingSlug = inquiry.createdAcademyId
    ? academySlugById.get(inquiry.createdAcademyId)
    : undefined;

  function handleDelete() {
    if (
      window.confirm(
        `Permanently delete the inquiry from ${inquiry.name}? This cannot be undone.`
      )
    ) {
      deleteInquiry.mutate(inquiry._id);
    }
  }

  function handleAccept() {
    acceptInquiry.mutate(inquiry._id, { onSuccess: onAccepted });
  }

  const busy = updateStatus.isPending || acceptInquiry.isPending || deleteInquiry.isPending;
  const actionError = [updateStatus, acceptInquiry, deleteInquiry]
    .map((m) => m.error)
    .find((err) => !!err);
  const actionErrorMessage = axios.isAxiosError(actionError)
    ? actionError.response?.data?.error || actionError.response?.data?.message
    : actionError
      ? "Action failed. Try again."
      : null;

  const extraRow = expanded || actionErrorMessage;
  const rowBorderClass = isLast && !extraRow ? "" : "border-b";

  return (
    <>
      <tr
        className={`${rowBorderClass} transition-opacity`}
        style={{ borderColor: EMBER_BORDER, opacity: isArchived ? 0.55 : 1 }}
      >
        <td className="px-4 py-3 whitespace-nowrap">
          <TypeBadge type="inquiry" />
        </td>
        <td
          className="px-4 py-3 font-semibold text-white whitespace-nowrap"
          style={{ borderLeft: isNew ? `3px solid ${EMBER_DEEP}` : "3px solid transparent" }}
        >
          {inquiry.academyName}
        </td>
        <td className="px-4 py-3 text-sm whitespace-nowrap" style={{ color: EMBER_TEXT_MUTED }}>
          <div>{inquiry.name}</div>
          <div className="text-xs" style={{ color: EMBER_TEXT_FAINT }}>{inquiry.email}</div>
        </td>
        <td className="px-4 py-3 text-sm whitespace-nowrap" style={{ color: EMBER_TEXT_FAINT }}>
          —
        </td>
        <td className="px-4 py-3 text-sm whitespace-nowrap" style={{ color: EMBER_TEXT_FAINT }}>
          {formatDate(inquiry.createdAt)}
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: EMBER_TEXT_MUTED }}>
            <span
              className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
              style={{ background: getStatusMeta(inquiry.status).dot }}
            />
            {getStatusMeta(inquiry.status).label}
          </span>
        </td>
        <td className="px-4 py-3">
          <div className="flex justify-end items-center gap-1.5">
            {resultingSlug && (
              <a
                href={`/academies/${resultingSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium mr-1 whitespace-nowrap transition-colors hover:text-white"
                style={{ color: EMBER_TEXT_MUTED }}
              >
                → View academy
              </a>
            )}
            {isNew ? (
              <>
                <ActionButton onClick={handleAccept} disabled={busy} title="Accept — creates the academy" color="#4ADE80">
                  <Check size={14} />
                </ActionButton>
                <ActionButton
                  onClick={() => updateStatus.mutate({ id: inquiry._id, status: "rejected" })}
                  disabled={busy}
                  title="Reject"
                  color="#F87171"
                >
                  <X size={14} />
                </ActionButton>
              </>
            ) : isArchived ? (
              <ActionButton onClick={handleDelete} disabled={busy} title="Delete permanently" color="#F87171">
                <Trash2 size={14} />
              </ActionButton>
            ) : (
              <ActionButton
                onClick={() => updateStatus.mutate({ id: inquiry._id, status: "archived" })}
                disabled={busy}
                title="Archive"
                color={EMBER_TEXT_MUTED}
              >
                <Archive size={14} />
              </ActionButton>
            )}
            {hasDetails && (
              <ExpandToggle expanded={expanded} onClick={() => setExpanded((e) => !e)} />
            )}
          </div>
        </td>
      </tr>
      {expanded && hasDetails && (
        <tr className={isLast && !actionErrorMessage ? "" : "border-b"} style={{ borderColor: EMBER_BORDER }}>
          <td
            colSpan={COLUMN_COUNT}
            className="px-4 py-3 text-sm"
            style={{ color: EMBER_TEXT_MUTED, background: "rgba(255,255,255,0.02)" }}
          >
            {inquiry.phone && (
              <p className="mb-1"><strong className="text-white font-medium">Phone:</strong> {inquiry.phone}</p>
            )}
            {inquiry.message && <p>{inquiry.message}</p>}
          </td>
        </tr>
      )}
      {actionErrorMessage && (
        <tr className={isLast ? "" : "border-b"} style={{ borderColor: EMBER_BORDER }}>
          <td colSpan={COLUMN_COUNT} className="px-4 py-2 text-xs text-red-400">
            {actionErrorMessage}
          </td>
        </tr>
      )}
    </>
  );
}

const HEADERS = ["Type", "Name", "Contact", "Path/Subject", "Date", "Status", ""];

export default function DirectorySection() {
  const [tab, setTab] = useState<FilterTab>("all");
  const [search, setSearch] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");
  const [acceptedResult, setAcceptedResult] = useState<AcceptInquiryResult | null>(null);

  const { data: academies, isLoading: academiesLoading, isError: academiesError } = useAdminAcademies();
  // Unfiltered — the merge, filtering, and sorting all happen client-side.
  const { data: inquiries, isLoading: inquiriesLoading, isError: inquiriesError } = useInquiries();

  const isLoading = academiesLoading || inquiriesLoading;
  const isError = academiesError || inquiriesError;

  const academySlugById = useMemo(() => {
    const map = new Map<string, string>();
    academies?.forEach((a) => map.set(a._id, a.slug));
    return map;
  }, [academies]);

  const combined = useMemo<CombinedRow[]>(() => {
    const academyRows: CombinedRow[] = (academies ?? []).map((academy) => ({
      type: "academy",
      id: academy._id,
      date: academy.createdAt,
      academy,
    }));
    const inquiryRows: CombinedRow[] = (inquiries ?? []).map((inquiry) => ({
      type: "inquiry",
      id: inquiry._id,
      date: inquiry.createdAt,
      inquiry,
    }));
    return [...academyRows, ...inquiryRows];
  }, [academies, inquiries]);

  const counts = useMemo(() => {
    const c: Record<FilterTab, number> = {
      all: combined.length,
      academies: 0,
      new: 0,
      accepted: 0,
      rejected: 0,
      archived: 0,
    };
    combined.forEach((row) => {
      if (row.type === "academy") {
        c.academies += 1;
      } else {
        c[row.inquiry.status] = (c[row.inquiry.status] ?? 0) + 1;
      }
    });
    return c;
  }, [combined]);

  const visible = useMemo(() => {
    return combined
      .filter((row) => {
        if (tab === "all") return true;
        if (tab === "academies") return row.type === "academy";
        return row.type === "inquiry" && row.inquiry.status === tab;
      })
      .filter((row) => matchesSearch(row, search.trim().toLowerCase()))
      .sort((a, b) => {
        const diff = new Date(a.date).getTime() - new Date(b.date).getTime();
        return sortOrder === "newest" ? -diff : diff;
      });
  }, [combined, tab, search, sortOrder]);

  return (
    <section className="rounded-3xl border p-5 md:p-6" style={{ borderColor: EMBER_BORDER, background: EMBER_SURFACE_DEEP }}>
      <h2 className="text-xl font-bold text-white mb-1">Directory</h2>
      <p className="text-sm mb-5" style={{ color: EMBER_TEXT_MUTED }}>
        Every academy running on Ember, and every inquiry on its way to becoming one.
      </p>

      <div className="rounded-2xl border p-3 md:p-4 mb-5" style={{ borderColor: EMBER_BORDER, background: "rgba(255,255,255,0.02)" }}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1.5 flex-wrap">
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className="text-xs font-semibold px-3 py-2 rounded-xl border transition-all hover:bg-white/5"
                style={{
                  borderColor: active ? EMBER_DEEP : EMBER_BORDER,
                  background: active ? "rgba(255,94,26,0.14)" : "transparent",
                  color: active ? EMBER_AMBER : EMBER_TEXT_MUTED,
                }}
              >
                {t.label} ({counts[t.key]})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: EMBER_TEXT_FAINT }} /><input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, academy..."
            className="text-sm pl-9 pr-3 py-2 rounded-xl border bg-transparent text-white placeholder:text-[#6B6259] focus:outline-none transition-colors w-56"
            style={{ borderColor: EMBER_BORDER }}
          />
          </div>
          <button
            onClick={() => setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border transition-colors hover:bg-white/5 shrink-0"
            style={{ borderColor: EMBER_BORDER, color: EMBER_TEXT_MUTED }}
            title="Toggle sort order"
          >
            <ArrowDownUp size={13} />
            {sortOrder === "newest" ? "Newest" : "Oldest"}
          </button>
        </div>
      </div>
      </div>

      {isLoading && <p style={{ color: EMBER_TEXT_MUTED }}>Loading...</p>}

      {isError && (
        <p className="text-red-400">Failed to load the directory. Try refreshing the page.</p>
      )}

      {!isLoading && !isError && visible.length === 0 && (
        <p style={{ color: EMBER_TEXT_MUTED }}>
          {search || tab !== "all" ? "Nothing matches your filters." : "Nothing here yet."}
        </p>
      )}

      {!isLoading && !isError && visible.length > 0 && (
        <div
          className="rounded-2xl border overflow-x-auto"
          style={{ borderColor: EMBER_BORDER, background: "rgba(0,0,0,0.12)" }}
        >
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b" style={{ borderColor: EMBER_BORDER, background: "rgba(255,255,255,0.02)" }}>
                {HEADERS.map((h, i) => (
                  <th
                    key={h || i}
                    className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wide whitespace-nowrap"
                    style={{ color: EMBER_TEXT_FAINT }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row, i) =>
                row.type === "academy" ? (
                  <AcademyRow key={row.id} academy={row.academy} isLast={i === visible.length - 1} />
                ) : (
                  <InquiryRow
                    key={row.id}
                    inquiry={row.inquiry}
                    isLast={i === visible.length - 1}
                    academySlugById={academySlugById}
                    onAccepted={setAcceptedResult}
                  />
                )
              )}
            </tbody>
          </table>
        </div>
      )}

      {acceptedResult && (
        <AcceptedAcademyModal result={acceptedResult} onClose={() => setAcceptedResult(null)} />
      )}
    </section>
  );
}
