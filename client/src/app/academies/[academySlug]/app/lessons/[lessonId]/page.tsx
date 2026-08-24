"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { usePaths } from "@/lib/hooks/usePaths";
import { useJimmyContext } from "@/lib/jimmy-context";

type Lesson = {
  _id: string;
  title: string;
  type: "theory" | "quiz" | "challenge";
  floor: number;
  xpReward: number;
  content?: string;
  pathId: string;
};

type CompleteResult = {
  xpAwarded: number;
  totalXp: number;
  rankUp: string | null;
};

function useLesson(lessonId: string) {
  return useQuery<Lesson>({
    queryKey: ["lesson", lessonId],
    queryFn: async () => {
      const res = await api.get(`/lessons/id/${lessonId}`);
      return res.data.data;
    },
  });
}

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const academySlug = params.academySlug as string;
  const lessonId = params.lessonId as string;
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const isStudent = user?.role === "student";

  const { data: lesson, isLoading, error } = useLesson(lessonId);
  const { data: paths } = usePaths();
  const { setContext, clearContext } = useJimmyContext();
  const [result, setResult] = useState<CompleteResult | null>(null);

  const pathName = paths?.find((p) => p._id === lesson?.pathId)?.name;

  // Tell Jimmy about this lesson while it's open; clear on unmount so the
  // next page doesn't inherit a stale lesson context.
  useEffect(() => {
    if (!lesson) return;
    setContext({
      house: pathName,
      floor: lesson.floor,
      lessonTitle: lesson.title,
      lessonType: lesson.type,
    });
    return () => clearContext();
  }, [lesson, pathName, setContext, clearContext]);

  const completeMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post("/progress/complete", {
        lessonId,
        score: 100,
        hintsUsed: 0,
      });
      return res.data.data as CompleteResult;
    },
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["me"] });
      setTimeout(() => {
        router.push(`/academies/${academySlug}/app/dashboard`);
      }, 2000);
    },
  });

  if (isLoading) {
    return (
      <div className="p-8">
        <p className="text-[#737373] animate-pulse">Loading lesson...</p>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 max-w-lg">
          {axios.isAxiosError(error)
            ? error.response?.data?.message || "Failed to load lesson."
            : "Failed to load lesson."}
        </p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-2xl">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xs font-semibold uppercase tracking-wide text-[#7C3AED] bg-[#7C3AED]/10 px-2.5 py-1 rounded-full">
          {lesson.type}
        </span>
        <span className="text-xs font-mono text-[#A3A3A3] bg-[#2E2E2E] px-2.5 py-1 rounded-full">
          Floor {lesson.floor}
        </span>
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">{lesson.title}</h1>
      <p className="text-sm text-[#737373] mb-8">
        Worth <span className="text-[#A78BFA] font-medium">{lesson.xpReward} XP</span>
      </p>

      <div
        className="rounded-xl border border-[#2E2E2E] bg-[#1A1A1A] overflow-hidden mb-8 transition-colors hover:border-[#3A3A3A]"
        style={{ boxShadow: "0 8px 30px rgba(0, 0, 0, 0.25)" }}
      >
        <div className="flex items-center gap-1.5 px-5 py-3 border-b border-[#2E2E2E] bg-[#161616]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E14011]/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#F5C518]/70" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22C55E]/70" />
          <span className="ml-2 text-xs font-mono text-[#525252] truncate">
            {lesson.title.toLowerCase().replace(/\s+/g, "-")}.md
          </span>
        </div>
        <div className="p-6">
          {lesson.content ? (
            <p className="text-[#F5F5F5] whitespace-pre-wrap leading-relaxed">
              {lesson.content}
            </p>
          ) : (
            <p className="text-[#737373] italic">
              No content has been added for this lesson yet.
            </p>
          )}
        </div>
      </div>

      {isStudent ? (
        result ? (
          <div
            className="rounded-xl border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-4 py-3"
            style={{ boxShadow: "0 0 30px rgba(124, 58, 237, 0.15)" }}
          >
            <p className="text-white font-semibold">
              Lesson complete! +{result.xpAwarded} XP
            </p>
            {result.rankUp && (
              <p className="text-sm text-[#A78BFA] mt-1 capitalize">
                Rank up: {result.rankUp}!
              </p>
            )}
            <p className="text-sm text-[#737373] mt-1">
              Taking you back to your dashboard...
            </p>
          </div>
        ) : (
          <>
            {completeMutation.isError && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
                {axios.isAxiosError(completeMutation.error)
                  ? completeMutation.error.response?.data?.message ||
                    "Something went wrong. Try again."
                  : "Something went wrong. Try again."}
              </p>
            )}
            <button
              onClick={() => completeMutation.mutate()}
              disabled={completeMutation.isPending}
              className="px-6 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
              style={{
                background: "linear-gradient(135deg, #7C3AED, #E14011)",
                boxShadow: "0 4px 20px rgba(124, 58, 237, 0.25)",
              }}
            >
              {completeMutation.isPending ? "Marking complete..." : "Mark as Complete"}
            </button>
          </>
        )
      ) : (
        <Link
          href={`/academies/${academySlug}/app/instructor/lessons`}
          className="text-sm text-[#7C3AED] hover:text-[#A78BFA] hover:underline transition-colors"
        >
          ← Back to My Lessons
        </Link>
      )}
    </div>
  );
}
