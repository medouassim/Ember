"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import axios from "axios";
import api from "@/lib/api";
import LessonForm, { type EditableLesson } from "@/components/instructor/LessonForm";

export default function EditLessonPage() {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const lessonId = params.lessonId as string;

  // Instructors get the full quiz (incl. the answer key) from this endpoint.
  const { data: lesson, isLoading, error } = useQuery<EditableLesson>({
    queryKey: ["lesson", lessonId],
    queryFn: async () => {
      const res = await api.get(`/lessons/id/${lessonId}`);
      return res.data.data;
    },
  });

  return (
    <div className="p-8">
      <Link
        href={`/academies/${academySlug}/app/instructor/lessons`}
        className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text transition-colors mb-4"
      >
        <ChevronLeft size={16} /> Back to My Lessons
      </Link>
      <h1 className="text-3xl font-bold text-text mb-6">Edit Lesson</h1>

      {isLoading && <p className="text-text-muted animate-pulse">Loading lesson...</p>}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 max-w-lg">
          {axios.isAxiosError(error)
            ? error.response?.data?.error || error.response?.data?.message || "Failed to load lesson."
            : "Failed to load lesson."}
        </p>
      )}

      {/* Keyed so the form's initial state is rebuilt if the lesson changes. */}
      {lesson && (
        <Suspense fallback={null}>
          <LessonForm key={lesson._id} lesson={lesson} />
        </Suspense>
      )}
    </div>
  );
}
