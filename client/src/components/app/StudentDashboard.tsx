"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Flame, MapPinned, Target, Trophy, Zap } from "lucide-react";
import { usePaths, type Path as ApiPath } from "@/lib/hooks/usePaths";
import {
  useProgress,
  findContinueLesson,
  computeCompletionPct,
} from "@/lib/hooks/useProgress";
import { usePomodoroStreak } from "@/lib/hooks/usePomodoroStreak";
import { getRankProgress } from "@/lib/rank";
import PathsSection from "@/components/academy/PathsSection";
import { pathTheme } from "@/lib/pathTheme";
import type { User } from "@/lib/auth-context";
import { LESSON_TYPE_LABELS } from "@/lib/lessonTypes";

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: React.ReactNode;
  icon: typeof Zap;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-surface/75 border border-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40">
      <div className="absolute -right-3 -top-3 w-16 h-16 rounded-full bg-primary/10 blur-xl group-hover:bg-primary/20" />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-2xl font-bold tracking-tight text-white">{value}</p>
          <p className="mt-1 text-xs font-medium text-text-muted">{label}</p>
        </div>
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary">
          <Icon size={18} />
        </div>
      </div>
    </div>
  );
}

function EnrolledPathCard({
  path,
  academySlug,
}: {
  path: ApiPath;
  academySlug: string;
}) {
  const { data: progress } = useProgress(path._id);
  const pct = progress ? computeCompletionPct(progress.floors) : 0;
  const theme = pathTheme(path);

  return (
    <Link
      href={`/academies/${academySlug}/app/paths?path=${path._id}`}
      className="group block p-4 rounded-2xl bg-surface/75 border border-border hover:border-primary/50 hover:bg-surface transition-all hover:-translate-y-0.5"
    >
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="text-white font-semibold truncate">{path.name}</p>
        <ArrowRight size={16} className="shrink-0 text-text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
      </div>
      <div className="h-1.5 rounded-full bg-border mb-1.5">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: theme
              ? `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`
              : "linear-gradient(90deg, var(--color-primary), var(--color-secondary))",
          }}
        />
      </div>
      <p className="text-xs text-text-muted">{pct}% complete</p>
    </Link>
  );
}

export default function StudentDashboard({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;

  // Learning state comes from the nested StudentProfile. This component only
  // renders for students, so the profile is expected — the fallbacks just keep
  // the first render safe while it loads.
  const profile = user.studentProfile;
  const xp = profile?.xp ?? 0;
  const enrolledPaths = profile?.enrolledPaths ?? [];
  const activePathId = profile?.activePathId ?? null;

  const { data: paths } = usePaths();
  const { data: activeProgress } = useProgress(activePathId);
  const { data: pomodoro } = usePomodoroStreak();
  const rankInfo = getRankProgress(xp);

  const activePath = paths?.find((p) => p._id === activePathId);
  const enrolledPathObjs = (paths ?? []).filter((p) =>
    enrolledPaths.includes(p._id)
  );
  const continueLesson = activeProgress
    ? findContinueLesson(activeProgress.floors)
    : null;

  if (enrolledPaths.length === 0) {
    return (
      <div className="min-h-full p-6 md:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">Your learning space</p>
        <h1 className="text-3xl font-bold tracking-tight text-white mb-2">
          Welcome, {user.username}.
        </h1>
        <p className="text-text-muted mb-8">
          You haven&apos;t chosen a path yet.
        </p>
        <PathsSection mode="select" />
      </div>
    );
  }

  return (
    <div className="min-h-full p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex flex-col gap-2 mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Your command center</p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">Welcome back, {user.username}.</h1>
            <p className="text-text-muted mt-2">Small sessions build remarkable momentum.</p>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-border bg-surface/70 px-3 py-2 text-sm capitalize text-text-muted">
            <Trophy size={15} className="text-primary" /> {profile?.rank ?? "crasher"}
          </div>
        </div>
      </header>

      {activePath && (
        <section className="relative overflow-hidden mb-8 rounded-3xl border border-primary/25 bg-surface p-6 md:p-8">
          <div className="absolute inset-y-0 right-0 w-1/2 opacity-30 pointer-events-none" style={{ background: "radial-gradient(circle at 100% 0%, var(--color-primary), transparent 65%)" }} />
          <div className="relative grid gap-6 lg:grid-cols-[1fr_230px] lg:items-end">
            <div>
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-primary font-semibold mb-3">
                <Target size={15} /> Current mission
              </div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">{activePath.name}</h2>

              {continueLesson ? (
                <>
                  <p className="text-sm text-text-muted mb-5">Floor {continueLesson.floor} <span className="text-border mx-1">/</span> {LESSON_TYPE_LABELS[continueLesson.type]} <span className="text-border mx-1">/</span> {continueLesson.title}</p>
                  <Link href={`/academies/${academySlug}/app/lessons/${continueLesson._id}`} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-primary/20" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}>
                    Continue lesson <ArrowRight size={17} />
                  </Link>
                </>
              ) : (
                <>
                  <p className="text-sm text-text-muted mb-5">You&apos;ve completed every lesson on this path. Brilliant work.</p>
                  <Link href={`/academies/${academySlug}/app/paths?path=${activePath._id}`} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-primary/20" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}>
                    View floor map <MapPinned size={17} />
                  </Link>
                </>
              )}
            </div>
            <div className="rounded-2xl border border-white/10 bg-background/45 backdrop-blur p-5">
              <p className="text-xs uppercase tracking-wider text-text-muted mb-2">Rank progress</p>
              <p className="capitalize text-xl font-bold text-white">{rankInfo.rank}</p>
              <div className="h-2 rounded-full bg-border mt-4 mb-2 overflow-hidden"><div className="h-full rounded-full" style={{ width: `${rankInfo.progressPct}%`, background: "linear-gradient(90deg, var(--color-primary), var(--color-secondary))" }} /></div>
              <p className="text-xs text-text-muted">{rankInfo.nextRank ? `${rankInfo.progressPct}% to ${rankInfo.nextRank}` : "You reached the summit"}</p>
            </div>
          </div>
        </section>
      )}

      <div className="grid sm:grid-cols-3 gap-3 mb-10">
        <StatCard label="Total XP" value={xp} icon={Zap} />
        <StatCard label="Current rank" value={<span className="capitalize">{rankInfo.rank}</span>} icon={Trophy} />
        <StatCard label="Focus streak" value={pomodoro?.pomodoroStreak ?? "—"} icon={Flame} />
      </div>

      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-1">Keep exploring</p>
          <h2 className="text-xl font-bold text-white">Your paths</h2>
        </div>
        <Link
          href={`/academies/${academySlug}/app/paths`}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-white transition-colors"
        >
          View all <ArrowRight size={16} />
        </Link>
      </div>
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {enrolledPathObjs.map((path) => (
          <EnrolledPathCard key={path._id} path={path} academySlug={academySlug} />
        ))}
      </div>
    </div>
  );
}
