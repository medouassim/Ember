"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Flame, Sparkles, Timer } from "lucide-react";
import { usePaths } from "@/lib/hooks/usePaths";
import { useProgress, computeCompletionPct } from "@/lib/hooks/useProgress";
import { usePomodoroStreak } from "@/lib/hooks/usePomodoroStreak";
import { getRankProgress } from "@/lib/rank";
import RankBadge from "./RankBadge";
import ProfileIdentityCard from "./ProfileIdentityCard";
import AccountInfoCard from "./AccountInfoCard";
import type { User } from "@/lib/auth-context";

function EnrolledPathRow({ pathId, academySlug }: { pathId: string; academySlug: string }) {
  const { data: paths } = usePaths();
  const path = paths?.find((p) => p._id === pathId);
  const { data: progress } = useProgress(pathId);
  const pct = progress ? computeCompletionPct(progress.floors) : 0;

  if (!path) return null;

  return (
    <Link
      href={`/academies/${academySlug}/app/paths?path=${pathId}`}
      className="group block rounded-2xl border border-border bg-background/40 p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-semibold text-white truncate">{path.name}</span>
        <span className="text-xs font-medium text-text-muted shrink-0">{pct}%</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: "linear-gradient(90deg, var(--color-primary), var(--color-secondary))" }}
        />
      </div>
    </Link>
  );
}

export default function StudentProfile({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { data: pomodoro } = usePomodoroStreak();

  // Learning state comes from the nested StudentProfile.
  const profile = user.studentProfile;
  const xp = profile?.xp ?? 0;
  const enrolledPaths = profile?.enrolledPaths ?? [];
  const rankInfo = getRankProgress(xp);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <ProfileIdentityCard user={user} eyebrow="Student profile" badge={<RankBadge rank={profile?.rank ?? "crasher"} />} />

      <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-surface p-6 md:p-8 mb-6">
        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
        <div className="relative">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-primary font-semibold">
            <Sparkles size={15} /> Current rank
          </div>
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-4xl font-bold tracking-tight text-white capitalize">{rankInfo.rank}</p>
              <p className="mt-1 text-sm text-text-muted">{xp.toLocaleString()} XP earned</p>
            </div>
            <p className="text-sm font-medium text-text-muted">
              {rankInfo.nextRank
                ? `${rankInfo.progressPct}% to ${rankInfo.nextRank}`
                : "Max rank reached"}
            </p>
          </div>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-border">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${rankInfo.progressPct}%`, background: "linear-gradient(90deg, var(--color-primary), var(--color-secondary))" }}
            />
          </div>
          {rankInfo.nextMinXp !== null && (
            <p className="mt-2.5 text-xs text-text-muted">
              {Math.max(0, rankInfo.nextMinXp - xp).toLocaleString()} XP until {rankInfo.nextRank}
            </p>
          )}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
        <section className="rounded-3xl border border-border bg-surface/70 p-6 md:p-7">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-1">Learning</p>
              <h2 className="text-lg font-bold text-white">Enrolled paths</h2>
            </div>
            <Link href={`/academies/${academySlug}/app/paths`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-white transition-colors shrink-0">
              Browse <ArrowRight size={15} />
            </Link>
          </div>

          {enrolledPaths.length === 0 ? (
            <p className="text-sm text-text-muted italic">You haven&apos;t enrolled in any paths yet.</p>
          ) : (
            <div className="space-y-3">
              {enrolledPaths.map((pathId) => (
                <EnrolledPathRow key={pathId} pathId={pathId} academySlug={academySlug} />
              ))}
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="rounded-3xl border border-border bg-surface/70 p-6 md:p-7">
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-1">Focus</p>
            <h2 className="text-lg font-bold text-white mb-5">Pomodoro</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-border bg-background/40 p-4">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary mb-3"><Flame size={17} /></div>
                <p className="text-2xl font-bold text-white">{pomodoro?.pomodoroStreak ?? 0}</p>
                <p className="mt-0.5 text-xs text-text-muted">Day streak</p>
              </div>
              <div className="rounded-2xl border border-border bg-background/40 p-4">
                <div className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary mb-3"><Timer size={17} /></div>
                <p className="text-2xl font-bold text-white">{pomodoro?.totalPomodoroSessions ?? 0}</p>
                <p className="mt-0.5 text-xs text-text-muted">Sessions</p>
              </div>
            </div>
          </section>

          <AccountInfoCard user={user} />
        </div>
      </div>
    </div>
  );
}
