"use client";

import { useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  floorLessonsQuery,
  useFloorLessons,
  type FloorLesson,
} from "@/lib/hooks/useFloorLessons";
import { useOptionalUser } from "@/lib/hooks/useOptionalUser";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type FloorStatus = "completed" | "current" | "locked";

type Floor = {
  number: number;
  title: string;
  lessons: number;
  completedLessons: number;
  xp: number;
  earnedXp: number;
  status: FloorStatus;
};

type Theme = {
  primary: string;
  secondary: string;
};

// Used when no path-specific theme is passed in — falls back to the academy's
// own theme tokens. Per-path colours come from the Path document itself via
// pathTheme() in @/lib/pathTheme, not from any slug-keyed map.
const DEFAULT_THEME: Theme = { primary: "var(--color-primary)", secondary: "var(--color-secondary)" };

// Converts a hex color to an rgba() string so we can get translucent
// tints/glows from a single theme color without needing separate
// pre-computed variants for every universe.
function hexToRgba(color: string, alpha: number): string {
  return `color-mix(in srgb, ${color} ${alpha * 100}%, transparent)`;
}

const TYPE_LABELS: Record<FloorLesson["type"], string> = {
  theory: "Theory",
  quiz: "Quiz",
  challenge: "Challenge",
};

// Inline lesson list revealed when a floor is expanded.
function FloorLessonList({
  pathId,
  floor,
  isExpanded,
  theme,
  completedLessonIds,
  onOpenLesson,
}: {
  pathId?: string;
  floor: number;
  isExpanded: boolean;
  theme: Theme;
  completedLessonIds: Set<string>;
  onOpenLesson: (lessonId: string) => void;
}) {
  const { data: lessons, isLoading, isError } = useFloorLessons(
    pathId,
    floor,
    isExpanded
  );

  return (
    // grid-rows 0fr -> 1fr animates to the list's natural height, which a
    // fixed max-height can't do for a variable number of lessons.
    <div
      className={`grid transition-all duration-300 ease-out ${
        isExpanded ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0"
      }`}
      aria-hidden={!isExpanded}
    >
      <div className="overflow-hidden">
        <div className="border-t pt-4 space-y-2" style={{ borderColor: "var(--color-border)" }}>
          {isLoading && (
            <p className="text-xs text-text-muted">Loading lessons...</p>
          )}
          {isError && (
            <p className="text-xs text-red-400">Couldn&apos;t load this floor&apos;s lessons.</p>
          )}
          {lessons?.length === 0 && (
            <p className="text-xs text-text-muted italic">
              No lessons have been added to this floor yet.
            </p>
          )}
          {lessons?.map((lesson) => {
            const done = completedLessonIds.has(lesson._id);
            return (
              <button
                key={lesson._id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLesson(lesson._id);
                }}
                className="w-full flex items-center gap-3 rounded-lg border p-3 text-left transition-all hover:-translate-y-0.5"
                style={{
                  background: "var(--color-background)",
                  borderColor: "var(--color-border)",
                }}
              >
                <span
                  className="grid h-6 w-6 shrink-0 place-items-center rounded-full border"
                  style={{
                    background: done ? theme.primary : "transparent",
                    borderColor: done ? theme.primary : "var(--color-border)",
                  }}
                >
                  {done && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  )}
                </span>

                <span className="min-w-0 flex-1 text-sm font-medium text-white truncate">
                  {lesson.title}
                </span>

                <span
                  className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                  style={{
                    background: hexToRgba(theme.primary, 0.15),
                    color: theme.primary,
                  }}
                >
                  {TYPE_LABELS[lesson.type]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function FloorNode({
  floor,
  isLast,
  theme,
  pathId,
  academySlug,
  isExpanded,
  onToggle,
  completedLessonIds,
}: {
  floor: Floor;
  isLast: boolean;
  theme: Theme;
  pathId?: string;
  academySlug: string;
  isExpanded: boolean;
  onToggle: (floorNumber: number) => void;
  completedLessonIds: Set<string>;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [continuing, setContinuing] = useState(false);

  const isCompleted = floor.status === "completed";
  const isCurrent = floor.status === "current";
  const isLocked = floor.status === "locked";
  const progressPct = Math.round((floor.completedLessons / floor.lessons) * 100);

  function openLesson(lessonId: string) {
    router.push(`/academies/${academySlug}/app/lessons/${lessonId}`);
  }

  // Jumps straight to the first lesson on this floor the student hasn't
  // finished. fetchQuery reuses the cache when the floor is already open, so
  // this is instant in the common case.
  async function handleContinue() {
    if (!pathId || continuing) return;
    setContinuing(true);
    try {
      const lessons = await queryClient.fetchQuery(
        floorLessonsQuery(pathId, floor.number)
      );
      const next = lessons.find((l) => !completedLessonIds.has(l._id));

      if (next) {
        openLesson(next._id);
        return;
      }
      // Everything here is already done — show the list rather than dead-ending.
      if (!isExpanded) onToggle(floor.number);
    } finally {
      setContinuing(false);
    }
  }

  return (
    <div className={`floor-node flex gap-6 ${isLast ? "" : "pb-2"}`}>

      {/* Left — node + line */}
      <div className="flex flex-col items-center shrink-0">

        {/* Node */}
        <div className="relative shrink-0">
          {/* Pulse ring for current */}
          {isCurrent && (
            <div
              className="absolute inset-0 rounded-full animate-ping opacity-40"
              style={{ background: theme.primary, transform: "scale(1.8)" }}
            />
          )}
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center relative z-10 border-2"
            style={{
              background: isCompleted
                ? theme.primary
                : isCurrent
                ? `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`
                : "var(--color-surface)",
              borderColor: isLocked ? "var(--color-border)" : theme.primary,
              boxShadow: isCurrent
                ? `0 0 20px ${hexToRgba(theme.primary, 0.5)}`
                : isCompleted
                ? `0 0 10px ${hexToRgba(theme.primary, 0.3)}`
                : "none",
            }}
          >
            {isCompleted && (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                <path d="M20 6L9 17l-5-5" />
              </svg>
            )}
            {isCurrent && (
              <div className="w-3 h-3 rounded-full bg-white" />
            )}
            {isLocked && (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#525252" strokeWidth="2">
                <rect x="5" y="11" width="14" height="10" rx="2" />
                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
              </svg>
            )}
          </div>
        </div>

        {/* Connecting line — only colored up through completed floors,
            so the line visually stops where real progress stops */}
        {!isLast && (
          <div
            className="w-px flex-1 mt-2"
            style={{
              minHeight: "60px",
              background: isCompleted
                ? `linear-gradient(to bottom, ${theme.primary}, ${theme.secondary})`
                : "var(--color-border)",
            }}
          />
        )}
      </div>

      {/* Right — floor card. Clicking anywhere on an unlocked card toggles
          its lesson list; locked floors stay inert. */}
      <div
        role={isLocked ? undefined : "button"}
        tabIndex={isLocked ? undefined : 0}
        aria-expanded={isLocked ? undefined : isExpanded}
        onClick={isLocked ? undefined : () => onToggle(floor.number)}
        onKeyDown={
          isLocked
            ? undefined
            : (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle(floor.number);
                }
              }
        }
        className={`flex-1 mb-8 rounded-xl p-5 border transition-all duration-300 ${
          isLocked ? "opacity-50" : "cursor-pointer hover:-translate-y-0.5"
        }`}
        style={{
          background: isCurrent ? hexToRgba(theme.primary, 0.08) : "var(--color-surface)",
          borderColor: isCurrent || isExpanded ? theme.primary : "var(--color-border)",
          boxShadow: isCurrent ? `0 0 30px ${hexToRgba(theme.primary, 0.1)}` : "none",
        }}
      >
        {/* Floor number + title */}
        <div className="flex items-center gap-3 mb-3">
          <span
            className="text-xs font-mono px-2 py-1 rounded-md"
            style={{
              background: isLocked ? "var(--color-border)" : hexToRgba(theme.primary, 0.2),
              color: isLocked ? "#525252" : theme.primary,
            }}
          >
            FLOOR {floor.number}
          </span>
          {isCurrent && (
            <span className="text-xs text-green-500 font-medium">
              ● Current
            </span>
          )}
          {isCompleted && (
            <span className="text-xs text-[#525252]">Completed</span>
          )}
        </div>

        <h3
          className="text-lg font-bold mb-3"
          style={{ color: isLocked ? "#525252" : "var(--color-text)" }}
        >
          {floor.title}
        </h3>

        {/* Progress — only for unlocked */}
        {!isLocked && (
          <>
            <div
              className="h-1.5 rounded-full mb-2"
              style={{ background: "var(--color-border)" }}
            >
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progressPct}%`,
                  background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                }}
              />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">
                {floor.completedLessons}/{floor.lessons} lessons ·{" "}
                <span style={{ color: theme.primary }}>
                  {floor.earnedXp} XP
                </span>
              </span>

              {isCurrent && (
                <button
                  type="button"
                  disabled={continuing}
                  onClick={(e) => {
                    // Don't let the card's toggle also fire.
                    e.stopPropagation();
                    handleContinue();
                  }}
                  className="text-sm font-semibold px-4 py-1.5 rounded-lg text-white transition-all hover:opacity-90 hover:scale-105 disabled:opacity-60 disabled:hover:scale-100"
                  style={{
                    background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                  }}
                >
                  {continuing ? "Opening..." : "Continue →"}
                </button>
              )}
              {isCompleted && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle(floor.number);
                  }}
                  className="text-sm text-text-muted border border-border px-4 py-1.5 rounded-lg hover:text-white hover:border-[#525252] transition-all"
                >
                  {isExpanded ? "Hide ↑" : "Review →"}
                </button>
              )}
            </div>

            <FloorLessonList
              pathId={pathId}
              floor={floor.number}
              isExpanded={isExpanded}
              theme={theme}
              completedLessonIds={completedLessonIds}
              onOpenLesson={openLesson}
            />
          </>
        )}

        {/* Locked state */}
        {isLocked && (
          <p className="text-xs text-[#525252]">
            Complete the previous floor to unlock
          </p>
        )}
      </div>
    </div>
  );
}

type FloorMapProps = {
  floors: Floor[];
  // Needed to fetch a floor's lessons and to deep-link into them. Without it
  // the map still renders, just without expansion.
  pathId?: string;
  title?: string;
  subtitle?: string;
  theme?: Theme;
};

export default function FloorMap({
  floors,
  pathId,
  title = "One floor. Then the next.",
  subtitle = "You don't need to see the whole staircase to take the first step.",
  theme = DEFAULT_THEME,
}: FloorMapProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const params = useParams();
  const academySlug = params.academySlug as string;

  // One floor open at a time — opening another closes the previous.
  const [expandedFloor, setExpandedFloor] = useState<number | null>(null);

  // Drives the per-lesson checkmarks. Read via useOptionalUser because this
  // component also renders on the public academy page, outside AuthProvider.
  const { user } = useOptionalUser();
  const completedLessonIds = new Set(user?.studentProfile?.completedLessons ?? []);

  function toggleFloor(floorNumber: number) {
    setExpandedFloor((current) => (current === floorNumber ? null : floorNumber));
  }

  useGSAP(() => {
    if (floors.length === 0) return;

    gsap.from(".floor-map-header > *", {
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

    gsap.from(".floor-node", {
      opacity: 0,
      x: -20,
      duration: 0.5,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top 70%",
      },
    });
  }, { scope: sectionRef });

  if (floors.length === 0) return null;

  return (
    <section
      ref={sectionRef}
      className="relative px-6 py-24 max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="floor-map-header mb-16 text-center">
        <h2 className="text-5xl font-black text-white mb-4">{title}</h2>
        <p className="text-lg text-text-muted">{subtitle}</p>
      </div>

      {/* Floor nodes */}
      <div>
        {floors.map((floor, i) => (
          <FloorNode
            key={floor.number}
            floor={floor}
            isLast={i === floors.length - 1}
            theme={theme}
            pathId={pathId}
            academySlug={academySlug}
            isExpanded={expandedFloor === floor.number}
            onToggle={toggleFloor}
            completedLessonIds={completedLessonIds}
          />
        ))}
      </div>
    </section>
  );
}