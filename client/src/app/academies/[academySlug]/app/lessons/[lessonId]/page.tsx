"use client";

import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Award, BookOpen, BrainCircuit, CheckCircle2, ChevronLeft, Lock, MessageSquareText, Sparkles, Target } from "lucide-react";
import axios from "axios";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { usePaths } from "@/lib/hooks/usePaths";
import { useJimmyContext } from "@/lib/jimmy-context";
import QuizRunner from "@/components/app/QuizRunner";
import WrittenRunner from "@/components/app/WrittenRunner";
import { useWrittenResult } from "@/lib/hooks/useWrittenResult";
import type { StudentWrittenQuestion } from "@/lib/written";
import { LESSON_TYPE_LABELS, type LessonType } from "@/lib/lessonTypes";
import type { StudentQuizQuestion } from "@/lib/quiz";

type Lesson = {
  _id: string;
  title: string;
  type: LessonType;
  // The lesson's floor on its path (server-provided).
  floor: { _id: string; name: string } | null;
  xpReward: number;
  content?: string;
  pathId: string;
  // Students get the sanitized quiz (no answer key). Legacy quizzes have none.
  quiz?: { questions: StudentQuizQuestion[] };
  // One-to-one prompts (students never receive the rubric).
  written?: { questions: StudentWrittenQuestion[] };
};

type CompleteResult = {
  xpAwarded: number;
  totalXp: number;
  rankUp: string | null;
  // True when the lesson was already finished, so no XP was paid out again.
  alreadyCompleted?: boolean;
};

// The server answers 403 { code: "LESSON_LOCKED" } for a lesson the student
// hasn't unlocked yet — an expected state, not an error.
function isLessonLocked(error: unknown): boolean {
  return (
    axios.isAxiosError(error) &&
    error.response?.status === 403 &&
    error.response.data?.code === "LESSON_LOCKED"
  );
}

function useLesson(lessonId: string) {
  return useQuery<Lesson>({
    queryKey: ["lesson", lessonId],
    queryFn: async () => {
      const res = await api.get(`/lessons/id/${lessonId}`);
      return res.data.data;
    },
    // 4xx answers (locked, not found) won't change on a retry.
    retry: (failureCount, error) =>
      !(axios.isAxiosError(error) && (error.response?.status ?? 500) < 500) && failureCount < 1,
  });
}

export default function LessonPage() {
  const params = useParams();
  const router = useRouter();
  const academySlug = params.academySlug as string;
  const lessonId = params.lessonId as string;
  const queryClient = useQueryClient();
  const { user, refreshUser } = useAuth();
  const isStudent = user?.role === "student";
  // Drives the "already done" state so a finished lesson doesn't offer a
  // button that can only ever earn 0 XP.
  const isAlreadyCompleted = Boolean(
    user?.studentProfile?.completedLessons?.includes(lessonId)
  );

  const { data: lesson, isLoading, error } = useLesson(lessonId);
  const { data: paths } = usePaths();
  const { setContext, clearContext, setSuspended } = useJimmyContext();
  const [result, setResult] = useState<CompleteResult | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Quizzes with questions are graded on the server; legacy question-less
  // quizzes keep the "Mark as Complete" flow below.
  const quizQuestions = lesson?.type === "quiz" ? lesson.quiz?.questions ?? [] : [];
  const isGradedQuiz = quizQuestions.length > 0;

  const isWrittenLesson = lesson?.type === "written";
  const writtenQuestions = isWrittenLesson ? lesson?.written?.questions ?? [] : [];
  // undefined while loading, null when the student hasn't submitted yet.
  const { data: writtenResult } = useWrittenResult(lessonId, isStudent && isWrittenLesson);

  const pathName = paths?.find((p) => p._id === lesson?.pathId)?.name;
  const lessonMeta = lesson
    ? lesson.type === "theory"
      ? { label: LESSON_TYPE_LABELS.theory, icon: BookOpen, description: "Build a durable foundation before you move on." }
      : lesson.type === "quiz"
        ? { label: LESSON_TYPE_LABELS.quiz, icon: BrainCircuit, description: "Pause, think it through, and test what you know." }
        : lesson.type === "written"
          ? { label: LESSON_TYPE_LABELS.written, icon: MessageSquareText, description: "Explain it in your own words — AI feedback on every key idea." }
          : { label: LESSON_TYPE_LABELS.challenge, icon: Target, description: "Apply the idea and make it yours." }
    : null;

  // Tell Jimmy about this lesson while it's open; clear on unmount so the
  // next page doesn't inherit a stale lesson context.
  useEffect(() => {
    if (!lesson) return;
    setContext({
      house: pathName,
      floor: lesson.floor?.name,
      lessonTitle: lesson.title,
      lessonType: lesson.type,
    });
    return () => clearContext();
  }, [lesson, pathName, setContext, clearContext]);

  // No AI tutor during a graded quiz or one-to-one until the scored attempt
  // is in. Errs on hiding while the user (or the one-to-one result) loads.
  const suspendTutor =
    (isGradedQuiz && (!user || (isStudent && !isAlreadyCompleted && !quizSubmitted))) ||
    (isWrittenLesson && (!user || (isStudent && !writtenResult)));
  useEffect(() => {
    setSuspended(suspendTutor);
    return () => setSuspended(false);
  }, [suspendTutor, setSuspended]);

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
      // Completing a lesson can unlock the next one — refresh the path map.
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      // useAuth().user comes from /auth/, not the ["me"] query — without this
      // completedLessons stays stale and revisiting the lesson would still
      // offer the button.
      refreshUser();
      setTimeout(() => {
        router.push(`/academies/${academySlug}/app/dashboard`);
      }, 2000);
    },
  });

  if (isLoading) {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto">
        <p className="text-text-muted animate-pulse">Loading lesson...</p>
      </div>
    );
  }

  if (isLessonLocked(error)) {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto">
        <div className="max-w-lg rounded-3xl border border-border bg-surface px-6 py-8 text-center">
          <div className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            <Lock size={22} />
          </div>
          <h1 className="text-xl font-bold text-text">This lesson isn&apos;t unlocked yet</h1>
          <p className="mt-2 text-sm text-text-muted">
            Finish the lessons before it on your path, and it&apos;ll open up.
          </p>
          <Link
            href={`/academies/${academySlug}/app/paths`}
            className="mt-6 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-semibold text-white transition-all hover:opacity-90"
            style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
          >
            <ChevronLeft size={16} /> Back to your path
          </Link>
        </div>
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto">
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 max-w-lg">
          {axios.isAxiosError(error)
            ? error.response?.data?.error || error.response?.data?.message || "Failed to load lesson."
            : "Failed to load lesson."}
        </p>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto">
      <Link href={`/academies/${academySlug}/app/paths`} className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-white transition-colors mb-8">
        <ChevronLeft size={16} /> Back to paths
      </Link>

      <header className="mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary bg-primary/10 border border-primary/20 px-3 py-1.5 rounded-full">
            {lessonMeta && <lessonMeta.icon size={14} />} {lessonMeta?.label}
          </span>
          {lesson.floor && (
            <span className="text-xs font-medium text-text-muted bg-surface border border-border px-3 py-1.5 rounded-full">{lesson.floor.name}</span>
          )}
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary bg-primary/10 px-3 py-1.5 rounded-full"><Sparkles size={13} /> {lesson.xpReward} XP</span>
        </div>
        <h1 className="max-w-3xl text-3xl md:text-4xl font-bold tracking-tight text-white">{lesson.title}</h1>
        <p className="max-w-2xl mt-3 text-text-muted">{lessonMeta?.description}</p>
      </header>

      {/* A graded quiz's or one-to-one's content is an optional intro — skip the empty card. */}
      {(lesson.content || !(isGradedQuiz || isWrittenLesson)) && (
        <div className={`rounded-3xl border overflow-hidden mb-8 ${lesson.type === "theory" ? "border-border bg-surface" : "border-primary/30 bg-primary/5"}`}>
          <div className="flex items-center gap-2 px-5 py-3.5 border-b border-border bg-background/35">
            {lessonMeta && <lessonMeta.icon size={17} className="text-primary" />}
            <span className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">{lessonMeta?.label}</span>
            <span className="ml-auto text-xs text-text-muted">{pathName}</span>
          </div>
          <div className="p-6 md:p-8">
            {lesson.content ? (
              <p className="text-[1.05rem] text-text whitespace-pre-wrap leading-8">
                {lesson.content}
              </p>
            ) : (
              <p className="text-text-muted italic">
                No content has been added for this lesson yet.
              </p>
            )}
          </div>
        </div>
      )}

      {isStudent && isWrittenLesson ? (
        writtenQuestions.length > 0 && user ? (
          <WrittenRunner
            lessonId={lessonId}
            userId={user._id}
            questions={writtenQuestions}
            xpReward={lesson.xpReward}
          />
        ) : (
          <p className="text-text-muted italic">This lesson has no questions yet.</p>
        )
      ) : !isStudent && isWrittenLesson ? (
        // Instructors and owners see the prompts only — no form, no rubric.
        <div className="space-y-4">
          <div className="rounded-3xl border border-border bg-surface p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted mb-3">
              Questions students answer
            </p>
            <ol className="space-y-3 list-decimal list-inside">
              {writtenQuestions.map((q) => (
                <li key={q._id} className="text-text whitespace-pre-wrap">{q.prompt}</li>
              ))}
            </ol>
          </div>
          <Link
            href={`/academies/${academySlug}/app/instructor/lessons`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-white transition-colors"
          >
            <ChevronLeft size={16} /> Back to My Lessons
          </Link>
        </div>
      ) : isStudent && isGradedQuiz ? (
        <QuizRunner
          lessonId={lessonId}
          questions={quizQuestions}
          isPractice={isAlreadyCompleted || quizSubmitted}
          onSubmitted={() => setQuizSubmitted(true)}
        />
      ) : isStudent ? (
        result ? (
          <div className="relative overflow-hidden rounded-3xl border border-primary/40 bg-primary/10 px-6 py-7" style={{ boxShadow: "0 0 30px color-mix(in srgb, var(--color-primary) 15%, transparent)" }}>
            <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-primary/20 blur-2xl" />
            <div className="relative flex items-start gap-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}><CheckCircle2 size={24} /></div>
              <div>
                <p className="text-lg font-bold text-white">
                  {result.alreadyCompleted ? "Already completed." : "Lesson complete."}
                </p>
                <p className="mt-1 text-sm text-text-muted">
                  {result.alreadyCompleted
                    ? "You finished this one before, so no additional XP was awarded."
                    : "Your progress has been saved. Keep the momentum going."}
                </p>
              </div>
              {!result.alreadyCompleted && (
                <div className="ml-auto hidden sm:flex items-center gap-1.5 rounded-xl border border-primary/30 bg-background/40 px-3 py-2 text-primary font-bold"><Award size={17} /> +{result.xpAwarded} XP</div>
              )}
            </div>
            {!result.alreadyCompleted && (
              <p className="sm:hidden mt-4 inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-background/40 px-3 py-2 text-primary font-bold"><Award size={17} /> +{result.xpAwarded} XP</p>
            )}
            {result.rankUp && (
              <p className="text-sm text-primary mt-4 capitalize">Rank up: {result.rankUp}!</p>
            )}
            <p className="text-sm text-text-muted mt-2">
              Taking you back to your dashboard...
            </p>
          </div>
        ) : isAlreadyCompleted ? (
          // Finished previously — show status rather than a button that could
          // only ever return 0 XP.
          <div className="flex flex-wrap items-center gap-4 rounded-3xl border border-border bg-surface px-6 py-5">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/15 text-primary">
              <CheckCircle2 size={22} />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-white">Completed</p>
              <p className="mt-0.5 text-sm text-text-muted">
                You&apos;ve already earned the XP for this lesson. Revisit it any time.
              </p>
            </div>
            <Link
              href={`/academies/${academySlug}/app/paths`}
              className="ml-auto inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-white transition-colors"
            >
              Back to your path
            </Link>
          </div>
        ) : (
          <>
            {completeMutation.isError && (
              <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
                {axios.isAxiosError(completeMutation.error)
                  ? completeMutation.error.response?.data?.error ||
                    completeMutation.error.response?.data?.message ||
                    "Something went wrong. Try again."
                  : "Something went wrong. Try again."}
              </p>
            )}
            <button
              onClick={() => completeMutation.mutate()}
              disabled={completeMutation.isPending}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-50 disabled:hover:translate-y-0"
              style={{
                background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
                boxShadow: "0 4px 20px color-mix(in srgb, var(--color-primary) 25%, transparent)",
              }}
            >
              <CheckCircle2 size={18} /> {completeMutation.isPending ? "Marking complete..." : "Mark as Complete"}
            </button>
          </>
        )
      ) : (
        <Link
          href={`/academies/${academySlug}/app/instructor/lessons`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-white transition-colors"
        >
          <ChevronLeft size={16} /> Back to My Lessons
        </Link>
      )}
    </div>
  );
}
