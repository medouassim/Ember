"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { usePaths, type Path as ApiPath } from "@/lib/hooks/usePaths";
import {
  useProgress,
  findContinueLesson,
  computeCompletionPct,
} from "@/lib/hooks/useProgress";
import { usePomodoroStreak } from "@/lib/hooks/usePomodoroStreak";
import { getRankProgress } from "@/lib/rank";
import PathsSection from "@/components/academy/PathsSection";
import { PATH_THEMES } from "@/components/academy/FloorMap";

type User = {
  username: string;
  rank: string;
  xp: number;
  enrolledPaths: string[];
  activePathId: string | null;
};

function StatCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]">
      <p className="text-2xl font-bold text-white">{value}</p>
      <p className="text-sm text-[#737373]">{label}</p>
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
  const theme = PATH_THEMES[path.slug];

  return (
    <Link
      href={`/academies/${academySlug}/app/paths?path=${path._id}`}
      className="block p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] hover:border-[#7C3AED]/50 transition-colors"
    >
      <p className="text-white font-semibold mb-2 truncate">{path.name}</p>
      <div className="h-1.5 rounded-full bg-[#2E2E2E] mb-1.5">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${pct}%`,
            background: theme
              ? `linear-gradient(90deg, ${theme.primary}, ${theme.secondary})`
              : "linear-gradient(90deg, #7C3AED, #E14011)",
          }}
        />
      </div>
      <p className="text-xs text-[#737373]">{pct}% complete</p>
    </Link>
  );
}

export default function StudentDashboard({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;

  const { data: paths } = usePaths();
  const { data: activeProgress } = useProgress(user.activePathId);
  const { data: pomodoro } = usePomodoroStreak();
  const rankInfo = getRankProgress(user.xp);

  const activePath = paths?.find((p) => p._id === user.activePathId);
  const enrolledPathObjs = (paths ?? []).filter((p) =>
    user.enrolledPaths.includes(p._id)
  );
  const continueLesson = activeProgress
    ? findContinueLesson(activeProgress.floors)
    : null;

  if (user.enrolledPaths.length === 0) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome, {user.username} 🔥
        </h1>
        <p className="text-[#737373] mb-6">
          You haven&apos;t chosen a path yet.
        </p>
        <PathsSection mode="select" />
      </div>
    );
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-1">
        Welcome back, {user.username} 🔥
      </h1>
      <p className="text-[#737373] mb-6">
        {user.rank} · {user.xp} XP
      </p>

      <div className="grid grid-cols-3 gap-4 mb-8 max-w-2xl">
        <StatCard label="Total XP" value={user.xp} />

        <div className="p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]">
          <p className="text-2xl font-bold text-white capitalize">
            {rankInfo.rank}
          </p>
          <div className="h-1.5 rounded-full bg-[#2E2E2E] mt-2 mb-1.5">
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${rankInfo.progressPct}%`,
                background: "linear-gradient(90deg, #7C3AED, #E14011)",
              }}
            />
          </div>
          <p className="text-[10px] text-[#737373]">
            {rankInfo.nextRank
              ? `${rankInfo.progressPct}% to ${rankInfo.nextRank}`
              : "Max rank"}
          </p>
        </div>

        <StatCard label="Pomodoro streak" value={pomodoro?.pomodoroStreak ?? "—"} />
      </div>

      {activePath && (
        <div className="mb-8 max-w-2xl p-5 rounded-xl border border-[#2E2E2E] bg-[#1A1A1A]">
          <p className="text-xs uppercase tracking-wide text-[#7C3AED] font-semibold mb-1">
            Continue where you left off
          </p>
          <h2 className="text-xl font-bold text-white mb-1">
            {activePath.name}
          </h2>

          {continueLesson ? (
            <>
              <p className="text-sm text-[#737373] mb-4">
                Floor {continueLesson.floor} · {continueLesson.title}
              </p>
              <Link
                href={`/academies/${academySlug}/app/lessons/${continueLesson._id}`}
                className="inline-block px-5 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
              >
                Continue →
              </Link>
            </>
          ) : (
            <>
              <p className="text-sm text-[#737373] mb-4">
                You&apos;ve completed every lesson on this path 🎉
              </p>
              <Link
                href={`/academies/${academySlug}/app/paths?path=${activePath._id}`}
                className="inline-block px-5 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90"
                style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
              >
                View floor map →
              </Link>
            </>
          )}
        </div>
      )}

      <div className="flex items-center justify-between mb-3 max-w-2xl">
        <h2 className="text-lg font-semibold text-white">Your paths</h2>
        <Link
          href={`/academies/${academySlug}/app/paths`}
          className="text-sm text-[#7C3AED] hover:underline"
        >
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 max-w-2xl">
        {enrolledPathObjs.map((path) => (
          <EnrolledPathCard key={path._id} path={path} academySlug={academySlug} />
        ))}
      </div>
    </div>
  );
}
