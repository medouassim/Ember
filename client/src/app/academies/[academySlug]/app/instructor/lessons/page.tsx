"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";
import { usePaths } from "@/lib/hooks/usePaths";
import { LESSON_TYPE_LABELS, type LessonType } from "@/lib/lessonTypes";

type Lesson = {
  _id: string;
  title: string;
  type: LessonType;
  pathId: string;
  // From GET /instructor/lessons: the lesson's floor and its position on the path.
  floor: { _id: string; name: string; position: number } | null;
  order: number;
  xpReward: number;
};

function useMyLessons() {
  return useQuery<Lesson[]>({
    queryKey: ["my-lessons"],
    queryFn: async () => {
      const res = await api.get("/instructor/lessons");
      return res.data.data;
    },
  });
}

export default function MyLessonsPage() {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const queryClient = useQueryClient();
  const { data: lessons, isLoading, error } = useMyLessons();
  const { data: paths } = usePaths();
  const [deletingId, setDeletingId] = useState<string | null>(null);

  function pathName(pathId: string) {
    return paths?.find((p) => p._id === pathId)?.name ?? pathId;
  }

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/instructor/lessons/${id}`);
    },
    onMutate: (id) => setDeletingId(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-lessons"] });
    },
    onSettled: () => setDeletingId(null),
  });

  function handleDelete(lesson: Lesson) {
    if (!confirm(`Delete "${lesson.title}"? This can't be undone.`)) return;
    deleteMutation.mutate(lesson._id);
  }

  const TYPE_COLORS: Record<Lesson["type"], string> = {
    theory: "#3B82F6",
    quiz: "#F59E0B",
    challenge: "#E14011",
    written: "#10B981",
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-3xl font-bold text-white">My Lessons</h1>
        <Link
          href={`/academies/${academySlug}/app/instructor/lessons/new`}
          className="px-5 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 hover:scale-[1.02]"
          style={{
            background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
            boxShadow: "0 4px 20px color-mix(in srgb, var(--color-primary) 20%, transparent)",
          }}
        >
          + Create a Lesson
        </Link>
      </div>
      <p className="text-sm text-text-muted mb-6">
        Manage the lessons you&apos;ve created.
      </p>

      {isLoading && <p className="text-text-muted animate-pulse">Loading lessons...</p>}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {axios.isAxiosError(error)
            ? error.response?.data?.message || "Failed to load lessons."
            : "Failed to load lessons."}
        </p>
      )}

      {!isLoading && lessons?.length === 0 && (
        <div className="rounded-xl border border-dashed border-border px-6 py-10 text-center">
          <p className="text-text-muted mb-4">
            You haven&apos;t created any lessons yet.
          </p>
          <Link
            href={`/academies/${academySlug}/app/instructor/lessons/new`}
            className="text-sm font-medium text-primary hover:text-[#A78BFA] hover:underline transition-colors"
          >
            + Create your first lesson
          </Link>
        </div>
      )}

      {lessons && lessons.length > 0 && (
        <div className="rounded-xl border border-border bg-surface overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#161616] text-xs uppercase tracking-wide text-[#525252]">
                <th className="px-4 py-3 font-medium">Title</th>
                <th className="px-4 py-3 font-medium">Path</th>
                <th className="px-4 py-3 font-medium">Floor</th>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="px-4 py-3 font-medium">Type</th>
                <th className="px-4 py-3 font-medium">XP</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {lessons.map((lesson) => (
                <tr
                  key={lesson._id}
                  className="border-t border-border text-white transition-colors hover:bg-[#212121]"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/academies/${academySlug}/app/lessons/${lesson._id}`}
                      className="hover:underline hover:text-[#A78BFA] transition-colors"
                    >
                      {lesson.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-text-muted">
                    {pathName(lesson.pathId)}
                  </td>
                  <td className="px-4 py-3 text-text-muted text-sm">{lesson.floor?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-text-muted font-mono text-sm">{lesson.order}</td>
                  <td className="px-4 py-3">
                    <span
                      className="text-xs font-medium px-2.5 py-1 rounded-full"
                      style={{
                        color: TYPE_COLORS[lesson.type],
                        background: `${TYPE_COLORS[lesson.type]}1A`,
                      }}
                    >
                      {LESSON_TYPE_LABELS[lesson.type]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-[#A78BFA] font-mono text-sm">
                    {lesson.xpReward}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/academies/${academySlug}/app/instructor/lessons/${lesson._id}/edit`}
                        className="text-sm text-primary hover:text-[#A78BFA] hover:underline transition-colors"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(lesson)}
                        disabled={deletingId === lesson._id}
                        className="text-sm text-red-400 hover:text-red-300 hover:underline transition-colors disabled:opacity-50"
                      >
                        {deletingId === lesson._id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
