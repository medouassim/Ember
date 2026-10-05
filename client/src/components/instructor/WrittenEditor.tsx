"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  WRITTEN_LIMITS,
  newKeyPointDraft,
  newWrittenQuestionDraft,
  type WrittenQuestionDraft,
  type WrittenValidation,
} from "@/lib/written";

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors";

type WrittenEditorProps = {
  questions: WrittenQuestionDraft[];
  onChange: (questions: WrittenQuestionDraft[]) => void;
  validation: WrittenValidation;
  // Errors stay hidden until the first save attempt, like QuizEditor.
  showErrors: boolean;
};

export default function WrittenEditor({ questions, onChange, validation, showErrors }: WrittenEditorProps) {
  function updateQuestion(key: string, patch: Partial<WrittenQuestionDraft>) {
    onChange(questions.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  }

  function updateKeyPoint(questionKey: string, keyPointKey: string, text: string) {
    onChange(
      questions.map((q) =>
        q.key === questionKey
          ? { ...q, keyPoints: q.keyPoints.map((kp) => (kp.key === keyPointKey ? { ...kp, text } : kp)) }
          : q
      )
    );
  }

  const canAddQuestion = questions.length < WRITTEN_LIMITS.maxQuestions;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm text-text-muted">
          Questions <span className="text-text-muted/70">({questions.length}/{WRITTEN_LIMITS.maxQuestions})</span>
        </label>
        <p className="text-xs text-text-muted">Students answer in their own words; AI grades each key point.</p>
      </div>

      {questions.map((question, qIndex) => {
        const errors = showErrors ? validation.questionErrors[question.key] : undefined;
        return (
          <fieldset
            key={question.key}
            className={`rounded-xl border bg-background/40 p-4 space-y-3 ${errors ? "border-red-500/40" : "border-border"}`}
          >
            <div className="flex items-center justify-between">
              <legend className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">
                Question {qIndex + 1}
              </legend>
              <button
                type="button"
                onClick={() => onChange(questions.filter((q) => q.key !== question.key))}
                className="inline-flex items-center gap-1 text-xs text-text-muted hover:text-red-400 transition-colors"
              >
                <Trash2 size={13} /> Remove
              </button>
            </div>

            <textarea
              value={question.prompt}
              onChange={(e) => updateQuestion(question.key, { prompt: e.target.value })}
              rows={2}
              maxLength={WRITTEN_LIMITS.promptMax}
              className={`${inputClass} resize-y`}
              placeholder="Explain, in your own words, what HTML is used for."
            />

            <div className="space-y-2">
              <div>
                <p className="text-xs font-medium text-text">Key points</p>
                <p className="text-xs text-text-muted">Ideas a good answer should contain. The AI checks each one.</p>
              </div>
              {question.keyPoints.map((keyPoint, kIndex) => (
                <div key={keyPoint.key} className="flex items-center gap-2">
                  <span className="shrink-0 w-5 text-right text-xs text-text-muted">{kIndex + 1}.</span>
                  <input
                    type="text"
                    value={keyPoint.text}
                    onChange={(e) => updateKeyPoint(question.key, keyPoint.key, e.target.value)}
                    maxLength={WRITTEN_LIMITS.keyPointMax}
                    className={inputClass}
                    placeholder="HTML structures the content of a page"
                  />
                  <button
                    type="button"
                    aria-label={`Remove key point ${kIndex + 1}`}
                    disabled={question.keyPoints.length <= WRITTEN_LIMITS.minKeyPoints}
                    onClick={() =>
                      updateQuestion(question.key, {
                        keyPoints: question.keyPoints.filter((kp) => kp.key !== keyPoint.key),
                      })
                    }
                    className="shrink-0 p-2 rounded-lg text-text-muted hover:text-red-400 transition-colors disabled:opacity-30 disabled:hover:text-text-muted"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {question.keyPoints.length < WRITTEN_LIMITS.maxKeyPoints && (
                <button
                  type="button"
                  onClick={() => updateQuestion(question.key, { keyPoints: [...question.keyPoints, newKeyPointDraft()] })}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-text transition-colors"
                >
                  <Plus size={13} /> Add key point
                </button>
              )}
            </div>

            <div>
              <textarea
                value={question.referenceAnswer}
                onChange={(e) => updateQuestion(question.key, { referenceAnswer: e.target.value })}
                rows={3}
                maxLength={WRITTEN_LIMITS.referenceMax}
                className={`${inputClass} resize-y text-sm`}
                placeholder="Reference answer (optional)"
              />
              <p className="mt-1 text-xs text-text-muted">Shown to students after they submit.</p>
            </div>

            {errors && (
              <ul className="text-xs text-red-400 space-y-0.5">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            )}
          </fieldset>
        );
      })}

      {showErrors && validation.writtenError && (
        <p className="text-xs text-red-400">{validation.writtenError}</p>
      )}

      <button
        type="button"
        disabled={!canAddQuestion}
        onClick={() => onChange([...questions, newWrittenQuestionDraft()])}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-3 text-sm font-medium text-text-muted hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:hover:border-border disabled:hover:text-text-muted"
      >
        <Plus size={15} /> {canAddQuestion ? "Add question" : `Maximum of ${WRITTEN_LIMITS.maxQuestions} questions`}
      </button>
    </div>
  );
}
