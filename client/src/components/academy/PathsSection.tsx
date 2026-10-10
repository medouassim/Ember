"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useOptionalUser } from "@/lib/hooks/useOptionalUser";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import api from "@/lib/api";
import { useAuthOptional } from "@/lib/auth-context";
import { usePaths, type Path as ApiPath } from "@/lib/hooks/usePaths";
import { IconWand, IconBolt, IconWing, IconFist, IconEye, IconRocket } from "./UniverseIcons";
import { JSX } from "react";
gsap.registerPlugin(ScrollTrigger, useGSAP);

type IconComponent = (props: { size?: string }) => JSX.Element;

type PathFlavor = {
  universe: string;
  tags: string[];
  locked: boolean;
  Icon: IconComponent;
};

// Presentational flavor that isn't (and doesn't need to be) stored on the
// Path document itself — keyed by slug so COOD's 6 seeded paths render
// pixel-identical to the old hardcoded version. Any path outside this map
// (e.g. a brand-new instructor-created one) falls back to DEFAULT_FLAVOR.
const PATH_FLAVOR: Record<string, PathFlavor> = {
  "intro-computers": {
    universe: "Harry Potter universe",
    tags: ["Hardware", "Files", "Terminal", "The internet"],
    locked: false,
    Icon: IconWand,
  },
  frontend: {
    universe: "Naruto universe",
    tags: ["HTML", "CSS", "JavaScript", "React"],
    locked: false,
    Icon: IconBolt,
  },
  backend: {
    universe: "Attack on Titan universe",
    tags: ["Node.js", "APIs", "SQL", "Auth"],
    locked: true,
    Icon: IconWing,
  },
  fullstack: {
    universe: "One Punch Man universe",
    tags: ["Frontend", "Backend", "Deploy", "Testing"],
    locked: true,
    Icon: IconFist,
  },
  "cs-fundamentals": {
    universe: "Death Note universe",
    tags: ["Algorithms", "Data structures", "Big O", "Logic"],
    locked: true,
    Icon: IconEye,
  },
  nextjs: {
    universe: "My Hero Academia universe",
    tags: ["App router", "Server components", "API routes", "Deploy"],
    locked: true,
    Icon: IconRocket,
  },
};

const DEFAULT_FLAVOR: PathFlavor = {
  universe: "",
  tags: [],
  locked: false,
  Icon: IconWand,
};

type CardModel = {
  id: string;
  slug: string;
  badge: string;
  universe: string;
  title: string;
  tags: string[];
  totalFloors: number;
  completedFloors: number;
  locked: boolean;
  bg: string;
  border: string;
  text: string;
  textMuted: string;
  Icon: IconComponent;
  createdBy?: string;
};

function toCardModel(path: ApiPath): CardModel {
  const flavor = PATH_FLAVOR[path.slug] ?? DEFAULT_FLAVOR;

  return {
    id: path._id,
    slug: path.slug,
    badge: path.name,
    universe: flavor.universe,
    title: path.description,
    tags: flavor.tags,
    // Real floor count from the path (stored floors), never a guess.
    totalFloors: Math.max(path.floors?.length ?? 1, 1),
    completedFloors: 0,
    locked: flavor.locked,
    bg: path.accentColor,
    border: path.goldColor,
    text: path.goldColor,
    textMuted: path.lightColor,
    Icon: flavor.Icon,
    createdBy: path.createdBy,
  };
}

function PathCard({
  path,
  compact,
  mode,
  selecting,
  enrolled,
  onSelect,
  editHref,
}: {
  path: CardModel;
  compact: boolean;
  mode: "browse" | "select";
  selecting: boolean;
  enrolled: boolean;
  onSelect: (id: string) => void;
  // Set only for the path's creator, and only on non-clickable (browse) cards
  // so the link is never nested inside a clickable card.
  editHref?: string;
}) {
  const progressPct = Math.round((path.completedFloors / path.totalFloors) * 100);
  // In select mode every path is freely choosable — "locked" only means
  // something in browse mode (the public landing page's path previews).
  const showLocked = mode === "browse" && path.locked;
  const clickable = mode === "select";

  return (
    <div
      className={`path-card relative overflow-hidden rounded-xl h-full flex flex-col transition-transform duration-300 hover:-translate-y-1 ${compact ? "p-3" : "p-5"} ${clickable ? "cursor-pointer" : ""}`}
      style={{
        background: path.bg,
        border: mode === "select" && enrolled ? `2px solid ${path.text}` : `2px solid ${path.border}`,
        opacity: showLocked ? 0.88 : 1,
        boxShadow: mode === "select" && enrolled ? `0 0 0 2px ${path.bg}, 0 0 0 4px ${path.text}` : "none",
      }}
      onClick={clickable ? () => onSelect(path.id) : undefined}
      role={clickable ? "button" : undefined}
      tabIndex={clickable ? 0 : undefined}
      onKeyDown={
        clickable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelect(path.id);
              }
            }
          : undefined
      }
    >
      {/* Faint watermark glyph — quiet texture, doesn't compete with content */}
      <div
        className="absolute pointer-events-none"
        style={{ color: path.text, opacity: 0.1, bottom: compact ? "-10px" : "-16px", right: compact ? "-10px" : "-16px" }}
      >
        <path.Icon size={compact ? "64" : "104"} />
      </div>

      <div className={`relative flex items-center justify-between ${compact ? "mb-2" : "mb-4"}`}>
        <span
          className={`font-medium rounded-full ${compact ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1"}`}
          style={{ background: path.border, color: path.bg }}
        >
          {path.badge}
        </span>
        {mode === "select" && enrolled ? (
          <span
            className={`font-semibold rounded-full ${compact ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1"}`}
            style={{ background: path.text, color: path.bg }}
          >
            Enrolled
          </span>
        ) : (
          !compact && path.universe && (
            <span className="text-[11px] font-medium" style={{ color: path.textMuted }}>
              {path.universe}
            </span>
          )
        )}
      </div>

      <p
        className={`relative font-bold ${compact ? "text-base mb-1.5 leading-tight" : "text-2xl mb-3"}`}
        style={{ color: path.text }}
      >
        {path.title}
      </p>

      {!compact && path.tags.length > 0 && (
        <div className="relative flex gap-1.5 flex-wrap mb-4">
          {path.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] px-2 py-1 rounded-md font-mono"
              style={{ background: `${path.border}1F`, color: path.text }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto">
        <div
          className={`relative rounded-full ${compact ? "h-0.5 mb-1.5" : "h-1 mb-2"}`}
          style={{ background: `${path.border}26` }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${progressPct}%`, background: path.border }}
          />
        </div>

        <div className="relative flex items-center justify-between">
          <span
            className={`flex items-center gap-1 ${compact ? "text-[10px]" : "text-xs"}`}
            style={{ color: path.textMuted }}
          >
            {showLocked && (
              <svg width={compact ? "9" : "12"} height={compact ? "9" : "12"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            )}
            {compact ? `${path.completedFloors}/${path.totalFloors}` : `${path.completedFloors} of ${path.totalFloors} floors`}
          </span>
          {mode === "browse" && editHref && (
            <Link
              href={editHref}
              className={`font-semibold underline-offset-2 hover:underline ${compact ? "text-[11px]" : "text-sm"}`}
              style={{ color: path.textMuted }}
            >
              Edit path
            </Link>
          )}
          {mode === "browse" ? (
            <Link
              href={path.locked ? "#" : `/paths/${path.slug}`}
              className={`font-semibold flex items-center gap-1 hover:gap-2 transition-all ${compact ? "text-[11px]" : "text-sm"}`}
              style={{ color: path.text }}
            >
              {compact ? "" : "Explore path"}
              <svg width={compact ? "11" : "14"} height={compact ? "11" : "14"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          ) : (
            <span
              className={`font-semibold flex items-center gap-1 transition-all ${compact ? "text-[11px]" : "text-sm"}`}
              style={{ color: path.text }}
            >
              {compact
                ? ""
                : selecting
                ? "Selecting..."
                : enrolled
                ? "Switch to this path"
                : "Enroll in this path"}
              <svg width={compact ? "11" : "14"} height={compact ? "11" : "14"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function PathsSection({
  animate = true,
  compact = false,
  mode = "browse",
  onSelected,
}: {
  animate?: boolean;
  compact?: boolean;
  mode?: "browse" | "select";
  onSelected?: (pathId: string) => void;
}) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const auth = useAuthOptional();
  // Present on the academy pages; used for the creator's "Edit path" link.
  const academySlug = useParams().academySlug as string | undefined;
  // Public academy pages render outside AuthProvider, so fall back to the
  // token-based user there (needed to spot the path's creator).
  const { user: optionalUser } = useOptionalUser();
  const viewer = auth?.user ?? optionalUser ?? null;
  // Enrollment lives on the student's nested StudentProfile now.
  const enrolledPathIds = auth?.user?.studentProfile?.enrolledPaths ?? [];
  const { data: paths, isLoading, error: fetchError } = usePaths();
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  async function handleSelect(pathId: string) {
    if (selectingId) return;
    setError("");
    setSelectingId(pathId);

    try {
      if (enrolledPathIds.includes(pathId)) {
        // Already enrolled — just switch the dashboard's active path, no re-enrollment.
        await api.put("/users/me/active-path", { activePathId: pathId });
      } else {
        // New path — enroll (adds to enrolledPaths) and make it active in one call.
        await api.put("/users/me", { pathId });
      }
      await auth?.refreshUser();
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      onSelected?.(pathId);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            "Something went wrong. Try again."
        );
      } else {
        setError("Something went wrong. Try again.");
      }
    } finally {
      setSelectingId(null);
    }
  }

  useGSAP(() => {
    if (!animate) return;

    gsap.from(".paths-header > *", {
      opacity: 0,
      y: 20,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 75%",
      },
    });

    gsap.from(".path-card", {
      opacity: 0,
      y: 40,
      duration: 0.5,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
      },
    });
  }, { scope: sectionRef, dependencies: [animate, paths] });

  const cards = (paths ?? []).map(toCardModel);

  return (
    <section
      id="paths"
      ref={sectionRef}
      className={`relative px-6 ${compact ? "py-0" : "py-24"} max-w-5xl mx-auto w-full`}
    >
      <div className={`paths-header ${compact ? "mb-4" : "mb-12"}`}>
        <h2 className={`font-black text-white ${compact ? "text-2xl mb-1" : "text-5xl mb-3"}`}>
          Choose your universe
        </h2>
        {!compact && (
          <p className="text-lg text-text-muted">
            Each path is a different world. Same destination: developer.
          </p>
        )}
      </div>

      {isLoading && <p className="text-text-muted">Loading paths...</p>}

      {fetchError && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          {axios.isAxiosError(fetchError)
            ? fetchError.response?.data?.message || "Failed to load paths."
            : "Failed to load paths."}
        </p>
      )}

      {mode === "select" && error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          {error}
        </p>
      )}

      {cards.length > 0 && (
        <div className={`grid grid-cols-2 lg:grid-cols-3 ${compact ? "gap-3" : "gap-4"}`}>
          {cards.map((path) => (
            <PathCard
              key={path.id}
              path={path}
              compact={compact}
              mode={mode}
              selecting={selectingId === path.id}
              enrolled={enrolledPathIds.includes(path.id)}
              onSelect={handleSelect}
              editHref={
                mode === "browse" && academySlug && viewer?.role === "instructor" && path.createdBy === viewer._id
                  ? `/academies/${academySlug}/app/instructor/paths/${path.id}/edit`
                  : undefined
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
