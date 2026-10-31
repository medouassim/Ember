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
import { useAcademy } from "@/lib/academy-context";
import { usePaths, usePublicPaths, type Path as ApiPath, type PublicPath } from "@/lib/hooks/usePaths";
import { ensureContrast, mixHex, pathAccent, readableMuted, readableOn, safeTheme } from "@/lib/academyLanding";
import type { AcademyTheme } from "@/types/Academy";
import LazyHeroIcon from "./icons/LazyHeroIcon";
gsap.registerPlugin(ScrollTrigger, useGSAP);

type CardModel = {
  id: string;
  slug: string;
  badge: string;
  // The path's own card label and watermark icon (both optional).
  label: string;
  title: string;
  tags: string[];
  totalFloors: number;
  completedFloors: number;
  color: string;
  icon: string;
  createdBy?: string;
};

function toCardModel(path: ApiPath): CardModel {
  return {
    id: path._id,
    slug: path.slug,
    badge: path.name,
    label: path.label?.trim() ?? "",
    title: path.description,
    tags: path.tags ?? [],
    // Real floor count from the path (stored floors), never a guess.
    totalFloors: Math.max(path.floors?.length ?? 1, 1),
    completedFloors: 0,
    color: path.accentColor,
    icon: path.icon ?? "",
    createdBy: path.createdBy,
  };
}

// Logged-out visitors get the public card fields (GET /academies/:slug/paths).
function publicCardModel(path: PublicPath): CardModel {
  return {
    id: path.slug,
    slug: path.slug,
    badge: path.name,
    label: path.label?.trim() ?? "",
    title: path.description,
    tags: path.tags ?? [],
    totalFloors: Math.max(path.floorCount, 1),
    completedFloors: 0,
    color: path.accentColor,
    icon: path.icon ?? "",
  };
}

// The card's colours, all checked against the academy's surface: the path's
// colour is the accent (top edge, badge, progress), falling back to the theme
// when it wouldn't show; text colours are computed to pass AA.
function cardColors(pathColor: string, theme: AcademyTheme) {
  const accent = pathAccent(pathColor, theme);
  return {
    accent,
    onAccent: readableOn(accent),
    accentText: ensureContrast(accent, theme.surfaceColor, 4.5),
    muted: readableMuted(theme, theme.surfaceColor),
    text: ensureContrast(theme.textColor, theme.surfaceColor, 4.5),
    tagBorder: mixHex(accent, theme.surfaceColor, 0.45),
    track: mixHex(theme.textColor, theme.surfaceColor, 0.85),
  };
}

function PathCard({
  path,
  theme,
  compact,
  mode,
  selecting,
  enrolled,
  onSelect,
  href,
  editHref,
}: {
  path: CardModel;
  theme: AcademyTheme;
  compact: boolean;
  mode: "browse" | "select";
  selecting: boolean;
  enrolled: boolean;
  onSelect: (id: string) => void;
  // Browse mode: where the whole card leads.
  href?: string;
  // Set only for the path's creator; a separate link beside the card's own.
  editHref?: string;
}) {
  const progressPct = Math.round((path.completedFloors / path.totalFloors) * 100);
  const clickable = mode === "select";
  const c = cardColors(path.color, theme);
  const selected = mode === "select" && enrolled;

  return (
    <div
      className={`path-card group relative overflow-hidden rounded-xl h-full flex flex-col transition-transform duration-300 hover:-translate-y-1 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${compact ? "p-3" : "p-5"} ${clickable ? "cursor-pointer" : ""}`}
      style={{
        background: theme.surfaceColor,
        border: `1px solid ${theme.borderColor}`,
        boxShadow: selected ? `0 0 0 2px ${c.accent}` : "none",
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
      {/* The path's colour as a thin top edge */}
      <div className="absolute inset-x-0 top-0 h-[3px]" style={{ background: c.accent }} aria-hidden="true" />

      {/* Faint watermark icon (the path's own, if set) — quiet texture */}
      {path.icon && (
        <div
          className="absolute pointer-events-none"
          aria-hidden="true"
          style={{ color: c.accent, opacity: 0.12, bottom: compact ? "-10px" : "-16px", right: compact ? "-10px" : "-16px" }}
        >
          <LazyHeroIcon name={path.icon} size={compact ? 64 : 104} strokeWidth={1.6} />
        </div>
      )}

      <div className={`relative flex items-center justify-between gap-3 min-w-0 ${compact ? "mb-2" : "mb-4"}`}>
        <span
          className={`min-w-0 max-w-full truncate whitespace-nowrap font-medium rounded-full ${compact ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1"}`}
          style={{ background: c.accent, color: c.onAccent }}
          title={path.badge}
        >
          {path.badge}
        </span>
        {selected ? (
          <span
            className={`shrink-0 font-semibold rounded-full ${compact ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1"}`}
            style={{ border: `1px solid ${c.accent}`, color: c.accentText }}
          >
            Enrolled
          </span>
        ) : (
          !compact && path.label && (
            <span className="min-w-0 truncate text-[11px] font-medium" style={{ color: c.muted }}>
              {path.label}
            </span>
          )
        )}
      </div>

      <p
        className={`relative font-bold ${compact ? "text-base mb-1.5 leading-tight" : "text-xl sm:text-2xl mb-3 leading-snug"}`}
        style={{ color: c.text }}
      >
        {href ? (
          // The whole card is this one link (its ::after covers the card).
          <Link href={href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {path.title}
            <span className="sr-only">, {path.badge}</span>
          </Link>
        ) : (
          path.title
        )}
      </p>

      {!compact && path.tags.length > 0 && (
        <div className="relative flex gap-1.5 flex-wrap mb-4">
          {path.tags.map((tag) => (
            <span
              key={tag}
              className="text-[11px] px-2 py-1 rounded-md font-mono"
              style={{ border: `1px solid ${c.tagBorder}`, color: c.text }}
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="mt-auto">
        <div className={`relative rounded-full ${compact ? "h-0.5 mb-1.5" : "h-1 mb-2"}`} style={{ background: c.track }}>
          <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progressPct}%`, background: c.accent }} />
        </div>

        <div className="relative flex items-center justify-between gap-3">
          <span className={`whitespace-nowrap ${compact ? "text-[10px]" : "text-xs"}`} style={{ color: c.muted }}>
            {compact ? `${path.completedFloors}/${path.totalFloors}` : `${path.completedFloors} of ${path.totalFloors} floors`}
          </span>
          {editHref && (
            <Link
              href={editHref}
              className={`relative z-10 whitespace-nowrap font-semibold underline-offset-2 hover:underline rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-text ${compact ? "text-[11px]" : "text-sm"}`}
              style={{ color: c.muted }}
            >
              Edit path
            </Link>
          )}
          <span
            className={`whitespace-nowrap font-semibold flex items-center gap-1 transition-all group-hover:gap-2 ${compact ? "text-[11px]" : "text-sm"}`}
            style={{ color: c.accentText }}
            aria-hidden={mode === "browse" ? true : undefined}
          >
            {compact
              ? ""
              : mode === "browse"
              ? "Explore path"
              : selecting
              ? "Selecting..."
              : enrolled
              ? "Switch to this path"
              : "Enroll in this path"}
            <svg width={compact ? "11" : "14"} height={compact ? "11" : "14"} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </span>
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
  const theme = safeTheme(useAcademy().theme);
  // Present on the academy pages; used for the cards' links.
  const academySlug = useParams().academySlug as string | undefined;
  // Public academy pages render outside AuthProvider, so fall back to the
  // token-based user there (needed to spot the path's creator).
  const { isLoggedIn, user: optionalUser } = useOptionalUser();
  const viewer = auth?.user ?? optionalUser ?? null;
  // Logged-out visitors on the landing page get the public list.
  const showPublic = mode === "browse" && !auth?.user && !isLoggedIn;
  // Enrollment lives on the student's nested StudentProfile now.
  const enrolledPathIds = auth?.user?.studentProfile?.enrolledPaths ?? [];
  const privatePaths = usePaths(!showPublic);
  const publicPaths = usePublicPaths(showPublic ? academySlug : undefined);
  const { isLoading, error: fetchError } = showPublic ? publicPaths : privatePaths;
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

  const cards = showPublic
    ? (publicPaths.data ?? []).map(publicCardModel)
    : (privatePaths.data ?? []).map(toCardModel);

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
  }, { scope: sectionRef, dependencies: [animate, cards.length] });

  // Logged out, a card leads to sign-up; logged in, to choosing a path.
  const cardHref = academySlug
    ? showPublic
      ? `/academies/${academySlug}/register`
      : `/academies/${academySlug}/app/paths`
    : undefined;
  // Browse mode on phones: one swipeable row (native scroll + snap); a grid from 640px.
  const browseRow = mode === "browse" && !compact;

  return (
    <section
      id="paths"
      ref={sectionRef}
      className={`relative px-6 ${compact ? "py-0" : "py-24"} max-w-5xl mx-auto w-full`}
    >
      <div className={`paths-header ${compact ? "mb-4" : "mb-12"}`}>
        <h2 className={`font-black text-text ${compact ? "text-2xl mb-1" : "text-4xl sm:text-5xl mb-3"}`}>
          Choose your path
        </h2>
        {!compact && (
          <p className="text-lg" style={{ color: readableMuted(theme) }}>
            Pick a path to start. You can switch paths any time.
          </p>
        )}
      </div>

      {isLoading && <p style={{ color: readableMuted(theme) }}>Loading paths...</p>}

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
        <ul
          className={
            browseRow
              ? "-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto overscroll-x-contain px-6 pb-3 pt-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:p-0 lg:grid-cols-3"
              : `grid grid-cols-2 lg:grid-cols-3 ${compact ? "gap-3" : "gap-4"}`
          }
        >
          {cards.map((path) => (
            <li
              key={path.id}
              className={browseRow ? "w-[85%] shrink-0 snap-start sm:w-auto" : undefined}
              // Focus alone only scrolls a link that is fully off-screen; bring the whole card in.
              onFocus={browseRow ? (e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" }) : undefined}
            >
              <PathCard
                path={path}
                theme={theme}
                compact={compact}
                mode={mode}
                selecting={selectingId === path.id}
                enrolled={enrolledPathIds.includes(path.id)}
                onSelect={handleSelect}
                href={mode === "browse" ? cardHref : undefined}
                editHref={
                  mode === "browse" && academySlug && viewer?.role === "instructor" && path.createdBy === viewer._id
                    ? `/academies/${academySlug}/app/instructor/paths/${path.id}/edit`
                    : undefined
                }
              />
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
