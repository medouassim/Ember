"use client";

import { useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import api from "@/lib/api";
import axios from "axios";
import { usePaths } from "@/lib/hooks/usePaths";
import { useAuth } from "@/lib/auth-context";
import QuizEditor from "@/components/instructor/QuizEditor";
import { LESSON_TYPE_LABELS } from "@/lib/lessonTypes";
import {
  newQuestionDraft,
  toQuestionDrafts,
  toQuizPayload,
  validateQuizDrafts,
  type InstructorQuiz,
  type QuizQuestionDraft,
} from "@/lib/quiz";

type LessonFormData = {
  title: string;
  floor: number;
  order: number;
  type: "theory" | "quiz" | "challenge";
  pathId: string;
  mdxSlug: string;
  content: string;
};

// Lesson as instructors receive it from GET /lessons/id/:id (full quiz).
export type EditableLesson = {
  _id: string;
  title: string;
  floor: number;
  order: number;
  type: "theory" | "quiz" | "challenge";
  pathId: string;
  mdxSlug: string;
  content?: string;
  quiz?: InstructorQuiz;
};

// Passing `lesson` switches the form to edit mode (PUT instead of POST).
export default function LessonForm({ lesson }: { lesson?: EditableLesson } = {}) {
  const router = useRouter();
  const params = useParams();
  const academySlug = params.academySlug as string;
  const queryClient = useQueryClient();
  const isEdit = lesson !== undefined;
  const { user } = useAuth();
  const { data: paths } = usePaths();

  // Instructors may only add lessons to paths they personally created. The
  // backend enforces this too — filtering here is just so instructors
  // aren't offered paths they'd immediately get a 403 trying to use.
  const visiblePaths = paths?.filter((path) => path.createdBy === user?._id);

  const [formData, setFormData] = useState<LessonFormData>({
    title: lesson?.title ?? "",
    floor: lesson?.floor ?? 0,
    order: lesson?.order ?? 1,
    type: lesson?.type ?? "theory",
    pathId: lesson?.pathId ?? "",
    mdxSlug: lesson?.mdxSlug ?? "",
    content: lesson?.content ?? "",
  });
  // Legacy quiz lessons were seeded without questions and complete via
  // "Mark as Complete". Editing one doesn't force questions onto it — it only
  // becomes a graded quiz once the instructor actually adds some.
  const isLegacyQuiz = lesson?.type === "quiz" && (lesson.quiz?.questions.length ?? 0) === 0;
  const [questions, setQuestions] = useState<QuizQuestionDraft[]>(() =>
    lesson?.quiz?.questions.length
      ? toQuestionDrafts(lesson.quiz)
      : isLegacyQuiz
        ? []
        : [newQuestionDraft()]
  );
  const [showQuizErrors, setShowQuizErrors] = useState(false);
  // Quiz intro is collapsed by default. Collapsing only hides the textarea —
  // `content` stays in formData and is always sent on save.
  const [introOpen, setIntroOpen] = useState(Boolean(lesson?.content?.trim()));
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const isQuiz = formData.type === "quiz";
  const keepLegacyQuiz = isQuiz && isLegacyQuiz && questions.length === 0;
  const quizValidation = validateQuizDrafts(questions);

  // Falls back to the first available path until the instructor picks one explicitly
  const selectedPathId = formData.pathId || visiblePaths?.[0]?._id || "";

  function handleChange(
    field: keyof LessonFormData,
    value: string | number
  ): void {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (isQuiz && !keepLegacyQuiz && !quizValidation.valid) {
      setShowQuizErrors(true);
      setError("Fix the highlighted checkpoint questions before saving.");
      return;
    }

    const payload = {
      ...formData,
      pathId: selectedPathId,
      ...(isQuiz && !keepLegacyQuiz ? { quiz: toQuizPayload(questions) } : {}),
    };

    setLoading(true);
    try {
      if (lesson) {
        await api.put(`/instructor/lessons/${lesson._id}`, payload);
        queryClient.invalidateQueries({ queryKey: ["lesson", lesson._id] });
      } else {
        await api.post("/instructor/lessons", payload);
      }
      queryClient.invalidateQueries({ queryKey: ["my-lessons"] });
      router.push(`/academies/${academySlug}/app/instructor/lessons`);
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.error ||
            err.response?.data?.message ||
            "Something went wrong. Try again."
        );
      } else {
        setError("Something went wrong. Try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={`space-y-5 rounded-xl border border-border bg-surface p-6 ${isQuiz ? "max-w-2xl" : "max-w-lg"}`}
      style={{ boxShadow: "0 8px 30px rgba(0, 0, 0, 0.25)" }}
    >
      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Lesson Title
        </label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          required
          minLength={3}
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          placeholder="What is HTML?"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm text-text-muted block mb-1.5">
            Floor
          </label>
          <input
            type="number"
            value={formData.floor}
            onChange={(e) => handleChange("floor", parseInt(e.target.value))}
            required
            min={0}
            className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          />
        </div>

        <div>
          <label className="text-sm text-text-muted block mb-1.5">
            Order
          </label>
          <input
            type="number"
            value={formData.order}
            onChange={(e) => handleChange("order", parseInt(e.target.value))}
            required
            min={1}
            className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          />
        </div>
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Type
        </label>
        <div className="grid grid-cols-3 gap-2">
          {(["theory", "quiz", "challenge"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleChange("type", t)}
              className={`py-2 rounded-lg text-sm font-medium border capitalize transition-colors ${
                formData.type === t
                  ? "bg-primary/20 border-primary text-white"
                  : "bg-[#161616] border-border text-text-muted hover:border-[#525252] hover:text-[#D4D4D4]"
              }`}
            >
              {LESSON_TYPE_LABELS[t]}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          Path
        </label>
        <select
          value={selectedPathId}
          onChange={(e) => handleChange("pathId", e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
        >
          {!paths && <option value="">Loading paths...</option>}
          {paths && !visiblePaths?.length && (
            <option value="">You haven&apos;t created any paths yet</option>
          )}
          {visiblePaths?.map((path) => (
            <option key={path._id} value={path._id}>
              {path.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-[#525252] mt-1.5">
          Showing only paths you created.
        </p>
      </div>

      <div>
        <label className="text-sm text-text-muted block mb-1.5">
          MDX Slug
        </label>
        <input
          type="text"
          value={formData.mdxSlug}
          onChange={(e) => handleChange("mdxSlug", e.target.value)}
          required
          className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors"
          placeholder="frontend/floor-0/04-my-new-lesson"
        />
      </div>

      {isQuiz ? (
        <div>
          <button
            type="button"
            onClick={() => setIntroOpen((open) => !open)}
            aria-expanded={introOpen}
            className="text-sm font-medium text-primary hover:text-text transition-colors"
          >
            {introOpen
              ? "− Hide intro"
              : formData.content.trim()
                ? "+ Show intro or instructions"
                : "+ Add intro or instructions"}
          </button>
          {introOpen && (
            <textarea
              value={formData.content}
              onChange={(e) => handleChange("content", e.target.value)}
              rows={3}
              className="mt-2 w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors resize-y"
              placeholder="Optional intro shown above the questions..."
            />
          )}
        </div>
      ) : (
        <div>
          <label className="text-sm text-text-muted block mb-1.5">
            Content
          </label>
          <textarea
            value={formData.content}
            onChange={(e) => handleChange("content", e.target.value)}
            required={formData.type === "theory"}
            rows={8}
            className="w-full px-4 py-2.5 rounded-lg bg-surface border border-border text-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors resize-y"
            placeholder="Write the lesson content here..."
          />
        </div>
      )}

      {isQuiz && (
        <>
          {keepLegacyQuiz && (
            <p className="text-xs text-text-muted bg-background/40 border border-border rounded-lg px-3 py-2">
              This checkpoint has no questions yet, so students complete it with &quot;Mark as Complete&quot;.
              Add questions to turn it into a graded checkpoint.
            </p>
          )}
          <QuizEditor
            questions={questions}
            onChange={setQuestions}
            validation={quizValidation}
            showErrors={showQuizErrors}
          />
        </>
      )}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2.5 rounded-lg font-semibold text-white transition-all hover:opacity-90 hover:scale-[1.02] disabled:opacity-50 disabled:hover:scale-100"
        style={{
          background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
          boxShadow: "0 4px 20px color-mix(in srgb, var(--color-primary) 25%, transparent)",
        }}
      >
        {isEdit
          ? loading ? "Saving..." : "Save Changes"
          : loading ? "Creating..." : "Create Lesson"}
      </button>
    </form>
  );
}