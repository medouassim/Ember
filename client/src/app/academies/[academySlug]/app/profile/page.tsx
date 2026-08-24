"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { usePaths } from "@/lib/hooks/usePaths";
import { useProgress, computeCompletionPct } from "@/lib/hooks/useProgress";
import { usePomodoroStreak } from "@/lib/hooks/usePomodoroStreak";
import { useMyLessons } from "@/lib/hooks/useMyLessons";
import { getRankProgress } from "@/lib/rank";
import RankBadge from "@/components/app/RankBadge";

function EnrolledPathRow({
  pathId,
  academySlug,
}: {
  pathId: string;
  academySlug: string;
}) {
  const { data: paths } = usePaths();
  const path = paths?.find((p) => p._id === pathId);
  const { data: progress } = useProgress(pathId);
  const pct = progress ? computeCompletionPct(progress.floors) : 0;

  if (!path) return null;

  return (
    <Link
      href={`/academies/${academySlug}/app/paths?path=${pathId}`}
      className="flex items-center justify-between px-4 py-3 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E] hover:border-[#7C3AED]/50 transition-colors"
    >
      <span className="text-sm font-medium text-white">{path.name}</span>
      <span className="text-xs text-[#737373]">{pct}% complete</span>
    </Link>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const params = useParams();
  const academySlug = params.academySlug as string;
  const isStudent = user?.role === "student";
  const isOwner = user?.role === "owner";

  const { data: pomodoro } = usePomodoroStreak(isStudent);
  const { data: lessons } = useMyLessons(!isStudent);
  const { data: paths } = usePaths();

  if (!user) return null;

  const rankInfo = getRankProgress(user.xp);
  const createdPathsCount = (paths ?? []).filter(
    (p) => p.createdBy === user._id
  ).length;

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-[#2E2E2E] flex items-center justify-center text-white font-bold text-xl uppercase shrink-0">
          {user.username.slice(0, 2)}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{user.username}</h1>
          <p className="text-sm text-[#737373] mb-1">{user.email}</p>
          {isStudent ? (
            <RankBadge rank={user.rank} />
          ) : (
            <span className="text-xs text-[#737373] capitalize">{user.role}</span>
          )}
        </div>
      </div>

      {isStudent ? (
        <>
          <div className="p-5 rounded-xl border border-[#2E2E2E] bg-[#1A1A1A] mb-6">
            <div className="flex items-center justify-between mb-2">
              <p className="text-white font-semibold">{user.xp} XP</p>
              <p className="text-xs text-[#737373]">
                {rankInfo.nextRank
                  ? `${rankInfo.progressPct}% to ${rankInfo.nextRank}`
                  : "Max rank reached"}
              </p>
            </div>
            <div className="h-1.5 rounded-full bg-[#2E2E2E]">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${rankInfo.progressPct}%`,
                  background: "linear-gradient(90deg, #7C3AED, #E14011)",
                }}
              />
            </div>
          </div>

          {pomodoro && (
            <div className="grid grid-cols-2 gap-4 mb-6 max-w-md">
              <div className="p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]">
                <p className="text-2xl font-bold text-white">
                  {pomodoro.pomodoroStreak}
                </p>
                <p className="text-sm text-[#737373]">Pomodoro streak</p>
              </div>
              <div className="p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]">
                <p className="text-2xl font-bold text-white">
                  {pomodoro.totalPomodoroSessions}
                </p>
                <p className="text-sm text-[#737373]">Sessions completed</p>
              </div>
            </div>
          )}

          <h2 className="text-lg font-semibold text-white mb-3">
            Enrolled paths
          </h2>
          {user.enrolledPaths.length === 0 ? (
            <p className="text-sm text-[#737373]">
              You haven&apos;t enrolled in any paths yet.
            </p>
          ) : (
            <div className="space-y-2">
              {user.enrolledPaths.map((pathId) => (
                <EnrolledPathRow
                  key={pathId}
                  pathId={pathId}
                  academySlug={academySlug}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="grid grid-cols-2 gap-4 max-w-md">
          <div className="p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]">
            <p className="text-2xl font-bold text-white">
              {lessons?.length ?? 0}
            </p>
            <p className="text-sm text-[#737373]">Lessons created</p>
          </div>
          {isOwner && (
            <div className="p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]">
              <p className="text-2xl font-bold text-white">
                {createdPathsCount}
              </p>
              <p className="text-sm text-[#737373]">Paths created</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
