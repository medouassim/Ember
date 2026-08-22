"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams } from "next/navigation";
import axios from "axios";
import api from "@/lib/api";
import { usePaths } from "@/lib/hooks/usePaths";

type Lesson = {
  _id: string;
  title: string;
  type: "theory" | "quiz" | "challenge";
  pathId: string;
  floor: number;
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

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-white">My Lessons</h1>
        <Link
          href={`/academies/${academySlug}/app/instructor/lessons/new`}
          className="px-5 py-2.5 rounded-lg font-semibold text-white transition-opacity hover:opacity-90"
          style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
        >
          + Create a Lesson
        </Link>
      </div>

      {isLoading && <p className="text-[#737373]">Loading lessons...</p>}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {axios.isAxiosError(error)
            ? error.response?.data?.message || "Failed to load lessons."
            : "Failed to load lessons."}
        </p>
      )}

      {!isLoading && lessons?.length === 0 && (
        <p className="text-[#737373]">
          You haven&apos;t created any lessons yet.
        </p>
      )}

      {lessons && lessons.length > 0 && (
        <div className="rounded-lg border border-[#2E2E2E] overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-[#1A1A1A] text-sm text-[#737373]">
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
                  className="border-t border-[#2E2E2E] text-white"
                >
                  <td className="px-4 py-3">
                    <Link
                      href={`/academies/${academySlug}/app/lessons/${lesson._id}`}
                      className="hover:underline hover:text-[#A78BFA]"
                    >
                      {lesson.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-[#737373]">
                    {pathName(lesson.pathId)}
                  </td>
                  <td className="px-4 py-3 text-[#737373]">{lesson.floor}</td>
                  <td className="px-4 py-3 text-[#737373]">{lesson.order}</td>
                  <td className="px-4 py-3 text-[#737373] capitalize">
                    {lesson.type}
                  </td>
                  <td className="px-4 py-3 text-[#737373]">
                    {lesson.xpReward}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-3">
                      <Link
                        href={`/academies/${academySlug}/app/instructor/lessons/${lesson._id}/edit`}
                        className="text-sm text-[#7C3AED] hover:underline"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(lesson)}
                        disabled={deletingId === lesson._id}
                        className="text-sm text-red-400 hover:underline disabled:opacity-50"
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
