"use client";

import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CircleCheck,
  CircleMinus,
  CircleX,
  Loader2,
  PenLine,
  Sparkles,
} from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { useWrittenResult, writtenResultKey } from "@/lib/hooks/useWrittenResult";
import {
  WRITTEN_LIMITS,
  clearAnswerDraft,
  loadAnswerDraft,
  saveAnswerDraft,
  type KeyPointStatus,
  type StudentWrittenQuestion,
  type WrittenResult,
  type WrittenReviewQuestion,
  type WrittenSubmitResult,
} from "@/lib/written";

const DRAFT_SAVE_DEBOUNCE_MS = 400;

const primaryButtonStyle = {
  background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
  boxShadow: "0 4px 20px color-mix(in srgb, var(--color-primary) 25%, transparent)",
};

// Details only known right after submitting (vs. reopening the result later).
type FreshSubmit = { xpAwarded: number; alreadyCompleted: boolean; rankUp: string | null };

type WrittenRunnerProps = {
  lessonId: string;
  userId: string;
  questions: StudentWrittenQuestion[];
  xpReward: number;
};

export default function WrittenRunner({ lessonId, userId, questions, xpReward }: WrittenRunnerProps) {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const { data: result, isLoading, error } = useWrittenResult(lessonId, true);
  const [fresh, setFresh] = useState<FreshSubmit | null>(null);

  if (isLoading) {
    return <p className="text-text-muted animate-pulse">Loading your one-to-one...</p>;
  }

  if (error) {
    return (
      <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
        {axios.isAxiosError(error)
          ? error.response?.data?.error || error.response?.data?.message || "Failed to load your result."
          : "Failed to load your result."}
      </p>
    );
  }

  if (result) {
    return <WrittenReview result={result} fresh={fresh} xpReward={xpReward} />;
  }

  return (
    <WrittenForm
      lessonId={lessonId}
      userId={userId}
      questions={questions}
      onSubmitted={(data) => {
        setFresh({ xpAwarded: data.xpAwarded, alreadyCompleted: data.alreadyCompleted, rankUp: data.rankUp });
        const submitted: WrittenResult = {
          score: data.score,
          submittedAt: new Date().toISOString(),
          results: data.results,
          completionRepaired: false,
          xpAwarded: data.xpAwarded,
        };
        queryClient.setQueryData(writtenResultKey(lessonId), submitted);
        queryClient.invalidateQueries({ queryKey: ["me"] });
        queryClient.invalidateQueries({ queryKey: ["progress"] });
        refreshUser();
      }}
    />
  );
}

// ── Answer form ─────────────────────────────────────────────────────

function WrittenForm({
  lessonId,
  userId,
  questions,
  onSubmitted,
}: {
  lessonId: string;
  userId: string;
  questions: StudentWrittenQuestion[];
  onSubmitted: (data: WrittenSubmitResult) => void;
}) {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const topRef = useRef<HTMLDivElement>(null);
  const reviewStep = questions.length;

  // Restored once on mount; this component only renders client-side after
  // the lesson has loaded, so reading localStorage here is safe.
  const [initialDraft] = useState(() => loadAnswerDraft(userId, lessonId));
  const [answers, setAnswers] = useState<Record<string, string>>(() => initialDraft?.answers ?? {});
  const [step, setStep] = useState(() => Math.min(Math.max(initialDraft?.step ?? 0, 0), reviewStep));
  const [confirming, setConfirming] = useState(false);

  const answerFor = (id: string) => answers[id] ?? "";
  const hasDraft = questions.some((q) => answerFor(q._id).trim().length > 0);
  const allAnswered = questions.every((q) => answerFor(q._id).trim().length > 0);

  const submitMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/lessons/${lessonId}/written/submit`, {
        answers: questions.map((q) => ({ questionId: q._id, text: answerFor(q._id).trim() })),
      });
      return res.data.data as WrittenSubmitResult;
    },
    onSuccess: (data) => {
      clearAnswerDraft(userId, lessonId);
      onSubmitted(data);
    },
    onError: (err) => {
      setConfirming(false);
      // Already submitted (e.g. another tab): show the stored result instead.
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        clearAnswerDraft(userId, lessonId);
        queryClient.invalidateQueries({ queryKey: writtenResultKey(lessonId) });
        queryClient.invalidateQueries({ queryKey: ["me"] });
        queryClient.invalidateQueries({ queryKey: ["progress"] });
        refreshUser();
      }
    },
  });
  const evaluating = submitMutation.isPending;

  // Debounced autosave; an all-empty form leaves no draft behind.
  useEffect(() => {
    if (evaluating) return;
    const timer = setTimeout(() => {
      if (hasDraft) saveAnswerDraft(userId, lessonId, { answers, step });
      else clearAnswerDraft(userId, lessonId);
    }, DRAFT_SAVE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [answers, step, hasDraft, evaluating, userId, lessonId]);

  // Warn before closing/reloading the tab while there's unsent work.
  useEffect(() => {
    if (!hasDraft) return;
    function onBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasDraft]);

  function goTo(next: number) {
    setStep(next);
    setConfirming(false);
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const errorMessage = (() => {
    const err = submitMutation.error;
    if (!err) return null;
    if (axios.isAxiosError(err)) {
      const status = err.response?.status;
      if (status === 409) return null; // handled by switching to the result view
      if (status === 429) return "You're submitting too quickly. Wait a minute, then try again.";
      if (status === 502)
        return (
          err.response?.data?.error ||
          "We couldn't grade your answers right now. Your draft is saved — please try again."
        );
      return err.response?.data?.error || err.response?.data?.message || "Something went wrong. Try again.";
    }
    return "Something went wrong. Try again.";
  })();

  const question = step < reviewStep ? questions[step] : null;

  return (
    <div ref={topRef} className="scroll-mt-6 space-y-5">
      {question ? (
        <div className="rounded-3xl border border-border bg-surface p-6">
          <div className="flex items-center justify-between gap-3 mb-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
              Question {step + 1} of {questions.length}
            </p>
            <div className="flex gap-1" aria-hidden>
              {questions.map((q, i) => (
                <span
                  key={q._id}
                  className={`h-1.5 w-5 rounded-full ${
                    i === step ? "bg-primary" : answerFor(q._id).trim() ? "bg-primary/40" : "bg-border"
                  }`}
                />
              ))}
            </div>
          </div>
          <p className="text-lg font-semibold text-text whitespace-pre-wrap">{question.prompt}</p>
          <textarea
            key={question._id}
            value={answerFor(question._id)}
            onChange={(e) => setAnswers((prev) => ({ ...prev, [question._id]: e.target.value }))}
            maxLength={WRITTEN_LIMITS.answerMax}
            rows={8}
            autoFocus
            disabled={evaluating}
            className="mt-4 w-full px-4 py-3 rounded-xl bg-background/40 border border-border text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors resize-y disabled:opacity-60"
            placeholder="Answer in your own words..."
          />
          <p className="mt-1 text-right text-xs text-text-muted">
            {answerFor(question._id).length}/{WRITTEN_LIMITS.answerMax}
          </p>
          <div className="mt-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => goTo(step - 1)}
              disabled={step === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-text-muted border border-border hover:text-text transition-colors disabled:opacity-40 disabled:hover:text-text-muted"
            >
              <ArrowLeft size={16} /> Back
            </button>
            <button
              type="button"
              onClick={() => goTo(step + 1)}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
              style={primaryButtonStyle}
            >
              {step + 1 === questions.length ? "Review & submit" : "Next"} <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="rounded-3xl border border-border bg-surface p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-1">Review & submit</p>
            <p className="text-sm text-text-muted">
              Check your answers. You can edit any of them before submitting.
            </p>
          </div>

          {questions.map((q, i) => {
            const text = answerFor(q._id).trim();
            return (
              <div key={q._id} className="rounded-3xl border border-border bg-surface p-5">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                    Question {i + 1}
                  </p>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    disabled={evaluating}
                    className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-text transition-colors disabled:opacity-40"
                  >
                    <PenLine size={14} /> Edit
                  </button>
                </div>
                <p className="mt-1 font-semibold text-text whitespace-pre-wrap">{q.prompt}</p>
                {text ? (
                  <p className="mt-2 text-sm text-text-muted whitespace-pre-wrap">{text}</p>
                ) : (
                  <p className="mt-2 text-sm text-red-400">No answer yet.</p>
                )}
              </div>
            );
          })}

          {errorMessage && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {errorMessage}
            </p>
          )}

          {evaluating ? (
            <div className="flex items-center gap-3 rounded-3xl border border-primary/40 bg-primary/10 px-6 py-5" role="status">
              <Loader2 size={20} className="shrink-0 animate-spin text-primary" />
              <p className="text-sm text-text">Evaluating your answers, this can take a few seconds.</p>
            </div>
          ) : confirming ? (
            <div className="rounded-3xl border border-primary/40 bg-primary/10 px-6 py-5">
              <p className="font-bold text-text">This is your one scored attempt.</p>
              <p className="mt-1 text-sm text-text-muted">
                Your answers are evaluated by AI and XP is awarded now.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => submitMutation.mutate()}
                  className="px-5 py-2.5 rounded-xl font-semibold text-white transition-all hover:opacity-90"
                  style={primaryButtonStyle}
                >
                  Submit for evaluation
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="px-5 py-2.5 rounded-xl font-semibold text-text-muted border border-border hover:text-text transition-colors"
                >
                  Keep editing
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => setConfirming(true)}
                disabled={!allAnswered}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-50 disabled:hover:translate-y-0"
                style={primaryButtonStyle}
              >
                <Sparkles size={18} /> {errorMessage ? "Try again" : "Submit answers"}
              </button>
              {!allAnswered && (
                <span className="text-sm text-text-muted">Answer every question to submit.</span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Review ──────────────────────────────────────────────────────────

const STATUS_STYLE: Record<KeyPointStatus, { label: string; className: string; Icon: typeof CircleCheck }> = {
  covered: { label: "Covered", className: "text-success", Icon: CircleCheck },
  partial: { label: "Partly covered", className: "text-amber-400", Icon: CircleMinus },
  missed: { label: "Missed", className: "text-red-400", Icon: CircleX },
};

function WrittenReview({
  result,
  fresh,
  xpReward,
}: {
  result: WrittenResult;
  fresh: FreshSubmit | null;
  xpReward: number;
}) {
  // Right after submitting we know exactly what was paid. On a later visit,
  // XP follows the first-attempt rule: round(xpReward × score / 100).
  const xpLabel = fresh
    ? fresh.alreadyCompleted
      ? "No XP (already completed)"
      : `+${fresh.xpAwarded} XP`
    : `${Math.round(xpReward * (result.score / 100))} XP earned`;

  return (
    <div className="space-y-5">
      <div
        className="relative overflow-hidden rounded-3xl border border-primary/40 bg-primary/10 px-6 py-7"
        style={{ boxShadow: "0 0 30px color-mix(in srgb, var(--color-primary) 15%, transparent)" }}
      >
        <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-primary/20 blur-2xl" />
        <div className="relative flex flex-wrap items-center gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Your score</p>
            <p className="text-4xl font-bold text-text">{result.score}%</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 rounded-xl border border-primary/30 bg-background/40 px-3 py-2 text-primary font-bold">
            <Award size={17} /> {xpLabel}
          </div>
        </div>
        {fresh?.rankUp && <p className="relative text-sm text-primary mt-4 capitalize">Rank up: {fresh.rankUp}!</p>}
      </div>

      <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
        <Sparkles size={13} /> AI feedback — it can make mistakes
      </p>

      {result.results.map((r, index) => (
        <ReviewQuestion key={r.questionId} index={index} question={r} />
      ))}
    </div>
  );
}

function ReviewQuestion({ index, question }: { index: number; question: WrittenReviewQuestion }) {
  return (
    <div className="rounded-3xl border border-border bg-surface p-6 space-y-4">
      <div>
        <div className="flex items-center justify-between gap-3 mb-1">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">Question {index + 1}</p>
          <span className="text-sm font-semibold text-text">{Math.round(question.score * 100)}%</span>
        </div>
        <p className="text-lg font-semibold text-text whitespace-pre-wrap">{question.prompt}</p>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted mb-1">Your answer</p>
        <p className="text-sm text-text whitespace-pre-wrap rounded-xl border border-border bg-background/40 px-4 py-3">
          {question.answer}
        </p>
      </div>

      <ul className="space-y-2">
        {question.keyPoints.map((kp, i) => {
          const style = STATUS_STYLE[kp.status];
          return (
            <li key={i} className="flex items-start gap-3 rounded-xl border border-border bg-background/40 px-4 py-3">
              <style.Icon size={18} className={`mt-0.5 shrink-0 ${style.className}`} aria-hidden />
              <div className="min-w-0">
                <p className="text-sm text-text">
                  {kp.text} <span className={`ml-1 text-xs font-semibold ${style.className}`}>{style.label}</span>
                </p>
                {kp.evidence && (
                  <p className="mt-1 text-xs text-text-muted italic border-l-2 border-border pl-2">
                    &ldquo;{kp.evidence}&rdquo;
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="text-sm text-text-muted whitespace-pre-wrap border-l-2 border-primary/50 pl-3">{question.feedback}</p>

      {question.referenceAnswer && (
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted mb-1">Reference answer</p>
          <p className="text-sm text-text whitespace-pre-wrap">{question.referenceAnswer}</p>
        </div>
      )}
    </div>
  );
}
