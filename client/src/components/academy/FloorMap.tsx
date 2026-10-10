"use client";

import { useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { ArrowRight, Check, Lock } from "lucide-react";
import { LESSON_TYPE_LABELS } from "@/lib/lessonTypes";
import type { PathProgress, ProgressFloor, ProgressLesson } from "@/lib/hooks/usePathProgress";

gsap.registerPlugin(ScrollTrigger, useGSAP);

// Everything here renders the server's GET /progress/:pathId as-is: floor
// states, lesson locks and nextLessonId all come from the server
// (server/src/lib/pathState.ts). Nothing is derived client-side.

type Theme = {
  primary: string;
  secondary: string;
};

// Used when no path-specific theme is passed in — falls back to the academy's
// own theme tokens. Per-path colours come from the Path document itself via
// pathTheme() in @/lib/pathTheme, not from any slug-keyed map.
const DEFAULT_THEME: Theme = { primary: "var(--color-primary)", secondary: "var(--color-secondary)" };

function tint(color: string, alpha: number): string {
  return `color-mix(in srgb, ${color} ${alpha * 100}%, transparent)`;
}

const STATE_LABEL: Record<ProgressFloor["state"], string> = {
  completed: "Completed",
  current: "Current",
  available: "Available",
  locked: "Locked",
  empty: "Coming soon",
};

function earnedXp(floor: ProgressFloor): number {
  return floor.lessons.reduce((sum, l) => sum + (l.completed ? l.xpReward : 0), 0);
}

// ── Lessons ─────────────────────────────────────────────────────────

function LessonRow({
  lesson,
  isNext,
  theme,
  onOpen,
}: {
  lesson: ProgressLesson;
  isNext: boolean;
  theme: Theme;
  onOpen: (lessonId: string) => void;
}) {
  const marker = (
    <span
      className="grid h-6 w-6 shrink-0 place-items-center rounded-full border"
      style={{
        background: lesson.completed ? theme.primary : "transparent",
        borderColor: lesson.completed ? theme.primary : "var(--color-border)",
        color: lesson.completed ? "white" : "var(--color-text-muted)",
      }}
    >
      {lesson.completed ? <Check size={12} strokeWidth={3} /> : lesson.locked ? <Lock size={11} /> : null}
    </span>
  );

  const typeBadge = (
    <span
      className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
      style={{
        background: lesson.locked ? "var(--color-border)" : tint(theme.primary, 0.15),
        color: lesson.locked ? "var(--color-text-muted)" : theme.primary,
      }}
    >
      {LESSON_TYPE_LABELS[lesson.type]}
    </span>
  );

  if (lesson.locked) {
    // Not a button: locked lessons can't be opened (the server would 403).
    return (
      <div
        aria-disabled="true"
        title="Finish the previous lesson first"
        className="w-full flex items-center gap-3 rounded-lg border p-3 opacity-60 cursor-not-allowed"
        style={{ background: "var(--color-background)", borderColor: "var(--color-border)" }}
      >
        {marker}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-text-muted truncate">{lesson.title}</span>
          <span className="block text-xs text-text-muted">Finish the previous lesson first</span>
        </span>
        {typeBadge}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onOpen(lesson._id);
      }}
      className="w-full flex items-center gap-3 rounded-lg border p-3 text-left transition-all hover:-translate-y-0.5"
      style={{
        background: isNext ? tint(theme.primary, 0.08) : "var(--color-background)",
        borderColor: isNext ? theme.primary : "var(--color-border)",
      }}
    >
      {marker}
      <span className="min-w-0 flex-1 text-sm font-medium text-text truncate">{lesson.title}</span>
      {isNext && (
        <span className="shrink-0 text-xs font-semibold" style={{ color: theme.primary }}>
          Up next
        </span>
      )}
      {typeBadge}
    </button>
  );
}

function LessonList({
  lessons,
  nextLessonId,
  theme,
  onOpen,
}: {
  lessons: ProgressLesson[];
  nextLessonId: string | null;
  theme: Theme;
  onOpen: (lessonId: string) => void;
}) {
  return (
    <div className="space-y-2">
      {lessons.map((lesson) => (
        <LessonRow
          key={lesson._id}
          lesson={lesson}
          isNext={lesson._id === nextLessonId}
          theme={theme}
          onOpen={onOpen}
        />
      ))}
    </div>
  );
}

function ContinueButton({ theme, onClick }: { theme: Theme; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        // Inside a floor card: don't also toggle the card.
        e.stopPropagation();
        onClick();
      }}
      className="inline-flex items-center gap-1.5 text-sm font-semibold px-4 py-1.5 rounded-lg text-white transition-all hover:opacity-90 hover:scale-105"
      style={{ background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})` }}
    >
      Continue <ArrowRight size={15} />
    </button>
  );
}

// ── Floors ──────────────────────────────────────────────────────────

function lockedMessage(threshold: number, previousFloorName: string | null): string {
  if (!previousFloorName) return "Locked";
  return threshold >= 100
    ? `Finish ${previousFloorName} to unlock`
    : `Finish ${threshold}% of ${previousFloorName} to unlock`;
}

function FloorNode({
  floor,
  previousFloorName,
  threshold,
  nextLessonId,
  isLast,
  isExpanded,
  theme,
  onToggle,
  onOpenLesson,
}: {
  floor: ProgressFloor;
  // Previous non-empty floor — the one this floor's unlock depends on.
  previousFloorName: string | null;
  threshold: number;
  nextLessonId: string | null;
  isLast: boolean;
  isExpanded: boolean;
  theme: Theme;
  onToggle: (floorId: string) => void;
  onOpenLesson: (lessonId: string) => void;
}) {
  const { state } = floor;
  const isCompleted = state === "completed";
  const isCurrent = state === "current";
  const isLocked = state === "locked";
  const isEmpty = state === "empty";
  const interactive = !isLocked && !isEmpty;
  const progressPct = floor.total === 0 ? 0 : Math.round((floor.completedCount / floor.total) * 100);
  const nextHere = nextLessonId !== null && floor.lessons.some((l) => l._id === nextLessonId);

  return (
    <div className={`floor-node flex gap-6 ${isLast ? "" : "pb-2"}`}>
      {/* Left — node + line */}
      <div className="flex flex-col items-center shrink-0">
        <div className="relative shrink-0">
          {isCurrent && (
            <div
              className="absolute inset-0 rounded-full animate-ping opacity-40"
              style={{ background: theme.primary, transform: "scale(1.8)" }}
            />
          )}
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center relative z-10 border-2 ${isEmpty ? "border-dashed" : ""}`}
            style={{
              background: isCompleted
                ? theme.primary
                : isCurrent
                  ? `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`
                  : "var(--color-surface)",
              borderColor: isLocked || isEmpty ? "var(--color-border)" : theme.primary,
              boxShadow: isCurrent
                ? `0 0 20px ${tint(theme.primary, 0.5)}`
                : isCompleted
                  ? `0 0 10px ${tint(theme.primary, 0.3)}`
                  : "none",
            }}
          >
            {isCompleted && <Check size={16} strokeWidth={2.5} className="text-white" />}
            {isCurrent && <div className="w-3 h-3 rounded-full bg-white" />}
            {state === "available" && <div className="w-2.5 h-2.5 rounded-full" style={{ background: theme.primary }} />}
            {isLocked && <Lock size={14} className="text-text-muted" />}
          </div>
        </div>

        {/* Line is coloured only through completed floors. */}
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

      {/* Right — floor card. Unlocked, non-empty cards toggle their lesson list. */}
      <div
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        aria-expanded={interactive ? isExpanded : undefined}
        aria-disabled={interactive ? undefined : true}
        onClick={interactive ? () => onToggle(floor._id) : undefined}
        onKeyDown={
          interactive
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onToggle(floor._id);
                }
              }
            : undefined
        }
        className={`flex-1 mb-8 rounded-xl p-5 border transition-all duration-300 ${
          interactive ? "cursor-pointer hover:-translate-y-0.5" : "opacity-60"
        } ${isEmpty ? "border-dashed" : ""}`}
        style={{
          background: isCurrent ? tint(theme.primary, 0.08) : "var(--color-surface)",
          borderColor: isCurrent || isExpanded ? theme.primary : "var(--color-border)",
          boxShadow: isCurrent ? `0 0 30px ${tint(theme.primary, 0.1)}` : "none",
        }}
      >
        <span
          className="inline-block mb-2 text-[11px] font-semibold uppercase tracking-[0.14em]"
          style={{ color: interactive ? theme.primary : "var(--color-text-muted)" }}
        >
          {STATE_LABEL[state]}
        </span>

        <h3 className={`text-lg font-bold ${interactive ? "text-text" : "text-text-muted"}`}>{floor.name}</h3>
        {floor.description && (
          <p className="mt-1 text-sm text-text-muted whitespace-pre-wrap">{floor.description}</p>
        )}

        {interactive && (
          <>
            <div className="h-1.5 rounded-full mt-4 mb-2" style={{ background: "var(--color-border)" }}>
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${progressPct}%`,
                  background: `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`,
                }}
              />
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-text-muted">
                {floor.completedCount}/{floor.total} lessons ·{" "}
                <span style={{ color: theme.primary }}>{earnedXp(floor)} XP</span>
              </span>
              {nextHere && nextLessonId ? (
                <ContinueButton theme={theme} onClick={() => onOpenLesson(nextLessonId)} />
              ) : (
                <span className="text-sm text-text-muted">{isExpanded ? "Hide ↑" : isCompleted ? "Review →" : "Lessons →"}</span>
              )}
            </div>

            {/* grid-rows 0fr -> 1fr animates to the list's natural height. */}
            <div
              className={`grid transition-all duration-300 ease-out ${
                isExpanded ? "grid-rows-[1fr] opacity-100 mt-4" : "grid-rows-[0fr] opacity-0"
              }`}
              aria-hidden={!isExpanded}
            >
              <div className="overflow-hidden">
                <div className="border-t pt-4" style={{ borderColor: "var(--color-border)" }}>
                  <LessonList lessons={floor.lessons} nextLessonId={nextLessonId} theme={theme} onOpen={onOpenLesson} />
                </div>
              </div>
            </div>
          </>
        )}

        {isLocked && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-text-muted">
            <Lock size={12} /> {lockedMessage(threshold, previousFloorName)}
          </p>
        )}
        {isEmpty && <p className="mt-3 text-xs text-text-muted">New lessons are on their way.</p>}
      </div>
    </div>
  );
}

// ── Map ─────────────────────────────────────────────────────────────

type FloorMapProps = {
  progress: PathProgress;
  title?: string;
  subtitle?: string;
  theme?: Theme;
};

export default function FloorMap({
  progress,
  title = "One floor. Then the next.",
  subtitle = "You don't need to see the whole staircase to take the first step.",
  theme = DEFAULT_THEME,
}: FloorMapProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { floors, nextLessonId, unlockThreshold } = progress;

  // One floor open at a time; the current floor starts open.
  const [expandedFloor, setExpandedFloor] = useState<string | null>(
    () => floors.find((f) => f.state === "current")?._id ?? null
  );

  function toggleFloor(floorId: string) {
    setExpandedFloor((current) => (current === floorId ? null : floorId));
  }

  function openLesson(lessonId: string) {
    router.push(`/academies/${academySlug}/app/lessons/${lessonId}`);
  }

  useGSAP(() => {
    if (floors.length === 0) return;

    gsap.from(".floor-map-header > *", {
      opacity: 0,
      y: 20,
      duration: 0.6,
      stagger: 0.1,
      ease: "power2.out",
      scrollTrigger: { trigger: sectionRef.current, start: "top 75%" },
    });

    gsap.from(".floor-node", {
      opacity: 0,
      x: -20,
      duration: 0.5,
      stagger: 0.15,
      ease: "power2.out",
      scrollTrigger: { trigger: sectionRef.current, start: "top 70%" },
    });
  }, { scope: sectionRef });

  if (floors.length === 0) return null;

  // For the locked message: each floor's previous non-empty floor (empty
  // floors are skipped for gating on the server too).
  const previousNonEmpty: (string | null)[] = [];
  let lastNonEmpty: string | null = null;
  for (const floor of floors) {
    previousNonEmpty.push(lastNonEmpty);
    if (floor.state !== "empty") lastNonEmpty = floor.name;
  }

  const singleFloor = floors.length === 1 ? floors[0] : null;

  return (
    <section ref={sectionRef} className="relative px-6 py-24 max-w-2xl mx-auto">
      <div className="floor-map-header mb-16 text-center">
        <h2 className="text-5xl font-black text-text mb-4">{title}</h2>
        <p className="text-lg text-text-muted">{subtitle}</p>
      </div>

      {singleFloor ? (
        // One floor: no floor header or card chrome — just the lesson trail.
        <div className="floor-node space-y-4">
          {singleFloor.state === "empty" ? (
            <p className="text-center text-text-muted">Coming soon — lessons are on their way.</p>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-text-muted">
                  {singleFloor.completedCount}/{singleFloor.total} lessons ·{" "}
                  <span style={{ color: theme.primary }}>{earnedXp(singleFloor)} XP</span>
                </span>
                {nextLessonId && <ContinueButton theme={theme} onClick={() => openLesson(nextLessonId)} />}
              </div>
              <LessonList lessons={singleFloor.lessons} nextLessonId={nextLessonId} theme={theme} onOpen={openLesson} />
            </>
          )}
        </div>
      ) : (
        <div>
          {floors.map((floor, i) => (
            <FloorNode
              key={floor._id}
              floor={floor}
              previousFloorName={previousNonEmpty[i]}
              threshold={unlockThreshold}
              nextLessonId={nextLessonId}
              isLast={i === floors.length - 1}
              isExpanded={expandedFloor === floor._id}
              theme={theme}
              onToggle={toggleFloor}
              onOpenLesson={openLesson}
            />
          ))}
        </div>
      )}
    </section>
  );
}
