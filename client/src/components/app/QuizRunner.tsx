"use client";

import { useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { Award, CheckCircle2, Circle, RotateCcw, XCircle } from "lucide-react";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { QuizQuestionResult, QuizSubmitResult, StudentQuizQuestion } from "@/lib/quiz";

type QuizRunnerProps = {
  lessonId: string;
  questions: StudentQuizQuestion[];
  // Already completed (before or during this visit) — submissions earn no XP.
  isPractice: boolean;
  onSubmitted: () => void;
};

const primaryButtonStyle = {
  background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))",
  boxShadow: "0 4px 20px color-mix(in srgb, var(--color-primary) 25%, transparent)",
};

export default function QuizRunner({ lessonId, questions, isPractice, onSubmitted }: QuizRunnerProps) {
  const queryClient = useQueryClient();
  const { refreshUser } = useAuth();
  const topRef = useRef<HTMLDivElement>(null);

  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);

  const answeredCount = questions.filter((q) => (selections[q._id]?.length ?? 0) > 0).length;
  const allAnswered = answeredCount === questions.length;

  const submitMutation = useMutation({
    mutationFn: async () => {
      const answers = questions
        .filter((q) => (selections[q._id]?.length ?? 0) > 0)
        .map((q) => ({ questionId: q._id, selectedChoiceIds: selections[q._id] }));
      const res = await api.post(`/lessons/${lessonId}/quiz/submit`, { answers });
      return res.data.data as QuizSubmitResult;
    },
    onSuccess: (data) => {
      setResult(data);
      setConfirming(false);
      onSubmitted();
      queryClient.invalidateQueries({ queryKey: ["me"] });
      // The first submission completes the lesson and can unlock the next.
      queryClient.invalidateQueries({ queryKey: ["progress"] });
      // useAuth().user comes from /auth/, not the ["me"] query — refresh it so
      // xp and completedLessons reflect the submission.
      refreshUser();
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
  });

  function pick(question: StudentQuizQuestion, choiceId: string, checked: boolean) {
    setSelections((prev) => {
      const current = prev[question._id] ?? [];
      const next = question.multiple
        ? checked
          ? [...current, choiceId]
          : current.filter((id) => id !== choiceId)
        : [choiceId];
      return { ...prev, [question._id]: next };
    });
  }

  function handleSubmit() {
    if (isPractice) submitMutation.mutate();
    else setConfirming(true);
  }

  function retake() {
    setSelections({});
    setResult(null);
    setConfirming(false);
    submitMutation.reset();
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div ref={topRef} className="scroll-mt-6">
      {result ? (
        <QuizResults questions={questions} result={result} onRetake={retake} />
      ) : (
        <div className="space-y-5">
          {isPractice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-text-muted bg-surface border border-border px-3 py-1.5 rounded-full">
              <RotateCcw size={13} /> Practice retake, no XP
            </span>
          )}

          {questions.map((question, index) => (
            <fieldset key={question._id} className="rounded-3xl border border-border bg-surface p-6">
              <legend className="sr-only">Question {index + 1}</legend>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary mb-2">
                Question {index + 1} of {questions.length}
              </p>
              <p className="text-lg font-semibold text-text whitespace-pre-wrap">{question.prompt}</p>
              {question.multiple && (
                <p className="mt-1 text-sm text-text-muted">Select all that apply.</p>
              )}
              <div className="mt-4 space-y-2">
                {question.choices.map((choice) => {
                  const checked = selections[question._id]?.includes(choice._id) ?? false;
                  return (
                    <label
                      key={choice._id}
                      className={`flex items-center gap-3 rounded-xl border px-4 py-3 cursor-pointer transition-colors ${
                        checked
                          ? "border-primary bg-primary/10 text-text"
                          : "border-border bg-background/40 text-text hover:border-primary/50"
                      }`}
                    >
                      <input
                        type={question.multiple ? "checkbox" : "radio"}
                        name={question._id}
                        checked={checked}
                        onChange={(e) => pick(question, choice._id, e.target.checked)}
                        className="accent-[var(--color-primary)]"
                      />
                      <span className="whitespace-pre-wrap">{choice.text}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ))}

          {submitMutation.isError && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {axios.isAxiosError(submitMutation.error)
                ? submitMutation.error.response?.data?.error ||
                  submitMutation.error.response?.data?.message ||
                  "Something went wrong. Try again."
                : "Something went wrong. Try again."}
            </p>
          )}

          {confirming ? (
            <div className="rounded-3xl border border-primary/40 bg-primary/10 px-6 py-5">
              <p className="font-bold text-text">This is your scored attempt.</p>
              <p className="mt-1 text-sm text-text-muted">XP is awarded on your first submission.</p>
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending}
                  className="px-5 py-2.5 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                  style={primaryButtonStyle}
                >
                  {submitMutation.isPending ? "Submitting..." : "Submit for score"}
                </button>
                <button
                  onClick={() => setConfirming(false)}
                  disabled={submitMutation.isPending}
                  className="px-5 py-2.5 rounded-xl font-semibold text-text-muted border border-border hover:text-text transition-colors disabled:opacity-50"
                >
                  Keep reviewing
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={handleSubmit}
                disabled={!allAnswered || submitMutation.isPending}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5 hover:opacity-90 disabled:opacity-50 disabled:hover:translate-y-0"
                style={primaryButtonStyle}
              >
                <CheckCircle2 size={18} /> {submitMutation.isPending ? "Submitting..." : "Submit answers"}
              </button>
              <span className="text-sm text-text-muted">
                {answeredCount} of {questions.length} answered
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function QuizResults({
  questions,
  result,
  onRetake,
}: {
  questions: StudentQuizQuestion[];
  result: QuizSubmitResult;
  onRetake: () => void;
}) {
  const resultsById = new Map<string, QuizQuestionResult>(result.results.map((r) => [r.questionId, r]));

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
            {result.bestScore > result.score && (
              <p className="mt-1 text-sm text-text-muted">Best: {result.bestScore}%</p>
            )}
          </div>
          <div className="ml-auto flex items-center gap-1.5 rounded-xl border border-primary/30 bg-background/40 px-3 py-2 text-primary font-bold">
            <Award size={17} />
            {result.alreadyCompleted ? "Practice, no XP" : `+${result.xpAwarded} XP`}
          </div>
        </div>
        {result.rankUp && (
          <p className="relative text-sm text-primary mt-4 capitalize">Rank up: {result.rankUp}!</p>
        )}
      </div>

      {questions.map((question, index) => {
        const r = resultsById.get(question._id);
        if (!r) return null;
        const status = r.score === 1 ? "Correct" : r.score === 0 ? "Incorrect" : "Partially correct";
        const statusClass =
          r.score === 1 ? "text-success" : r.score === 0 ? "text-red-400" : "text-primary";

        return (
          <div key={question._id} className="rounded-3xl border border-border bg-surface p-6">
            <div className="flex items-center justify-between gap-3 mb-2">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-text-muted">
                Question {index + 1}
              </p>
              <span className={`text-sm font-semibold ${statusClass}`}>{status}</span>
            </div>
            <p className="text-lg font-semibold text-text whitespace-pre-wrap">{question.prompt}</p>

            <ul className="mt-4 space-y-2">
              {question.choices.map((choice) => {
                const picked = r.selectedChoiceIds.includes(choice._id);
                const correct = r.correctChoiceIds.includes(choice._id);
                const rowClass = correct
                  ? "border-success/50 bg-success/10"
                  : picked
                    ? "border-red-500/40 bg-red-500/10"
                    : "border-border bg-background/40";
                return (
                  <li key={choice._id} className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${rowClass}`}>
                    {correct ? (
                      <CheckCircle2 size={18} className="shrink-0 text-success" />
                    ) : picked ? (
                      <XCircle size={18} className="shrink-0 text-red-400" />
                    ) : (
                      <Circle size={18} className="shrink-0 text-text-muted" />
                    )}
                    <span className="text-text whitespace-pre-wrap">{choice.text}</span>
                    <span className="ml-auto shrink-0 text-xs text-text-muted">
                      {picked && correct
                        ? "Your pick · correct"
                        : picked
                          ? "Your pick"
                          : correct
                            ? "Correct answer"
                            : ""}
                    </span>
                  </li>
                );
              })}
            </ul>

            {r.explanation && (
              <p className="mt-4 text-sm text-text-muted whitespace-pre-wrap border-l-2 border-primary/50 pl-3">
                {r.explanation}
              </p>
            )}
          </div>
        );
      })}

      <button
        onClick={onRetake}
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-text border border-border bg-surface hover:border-primary transition-colors"
      >
        <RotateCcw size={18} /> Retake
      </button>
    </div>
  );
}
