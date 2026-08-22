"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

type Lesson = {
  _id: string;
  title: string;
  type: "theory" | "quiz" | "challenge";
  floor: number;
  xpReward: number;
  content?: string;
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
  const [result, setResult] = useState<CompleteResult | null>(null);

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
        <p className="text-[#737373]">Loading lesson...</p>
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
      <div className="flex items-center gap-3 mb-1">
        <span className="text-xs font-medium uppercase tracking-wide text-[#7C3AED]">
          {lesson.type}
        </span>
        <span className="text-xs text-[#737373]">Floor {lesson.floor}</span>
      </div>

      <h1 className="text-3xl font-bold text-white mb-2">{lesson.title}</h1>
      <p className="text-sm text-[#737373] mb-8">
        Worth {lesson.xpReward} XP
      </p>

      <div className="rounded-lg border border-[#2E2E2E] bg-[#1A1A1A] p-6 mb-8">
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

      {isStudent ? (
        result ? (
          <div className="rounded-lg border border-[#7C3AED]/40 bg-[#7C3AED]/10 px-4 py-3">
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
              className="px-6 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
              style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
            >
              {completeMutation.isPending ? "Marking complete..." : "Mark as Complete"}
            </button>
          </>
        )
      ) : (
        <Link
          href={`/academies/${academySlug}/app/instructor/lessons`}
          className="text-sm text-[#7C3AED] hover:underline"
        >
          ← Back to My Lessons
        </Link>
      )}
    </div>
  );
}
