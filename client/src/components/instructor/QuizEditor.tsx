"use client";

import { Plus, Trash2 } from "lucide-react";
import {
  QUIZ_LIMITS,
  newChoiceDraft,
  newQuestionDraft,
  type QuizQuestionDraft,
  type QuizValidation,
} from "@/lib/quiz";

const inputClass =
  "w-full px-3 py-2 rounded-lg bg-surface border border-border text-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-colors";

type QuizEditorProps = {
  questions: QuizQuestionDraft[];
  onChange: (questions: QuizQuestionDraft[]) => void;
  validation: QuizValidation;
  // Errors stay hidden until the first save attempt so a fresh question
  // isn't covered in red before the instructor has typed anything.
  showErrors: boolean;
};

export default function QuizEditor({ questions, onChange, validation, showErrors }: QuizEditorProps) {
  function updateQuestion(key: string, patch: Partial<QuizQuestionDraft>) {
    onChange(questions.map((q) => (q.key === key ? { ...q, ...patch } : q)));
  }

  function updateChoice(questionKey: string, choiceKey: string, patch: { text?: string; isCorrect?: boolean }) {
    onChange(
      questions.map((q) =>
        q.key === questionKey
          ? { ...q, choices: q.choices.map((c) => (c.key === choiceKey ? { ...c, ...patch } : c)) }
          : q
      )
    );
  }

  const canAddQuestion = questions.length < QUIZ_LIMITS.maxQuestions;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm text-text-muted">
          Questions <span className="text-text-muted/70">({questions.length}/{QUIZ_LIMITS.maxQuestions})</span>
        </label>
        <p className="text-xs text-text-muted">Mark more than one correct choice for a multi-answer question.</p>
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
              maxLength={QUIZ_LIMITS.promptMax}
              className={`${inputClass} resize-y`}
              placeholder="What does HTML stand for?"
            />

            <div className="space-y-2">
              {question.choices.map((choice, cIndex) => (
                <div key={choice.key} className="flex items-center gap-2">
                  <label
                    className={`flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer transition-colors ${
                      choice.isCorrect
                        ? "border-success/50 bg-success/10 text-success"
                        : "border-border text-text-muted hover:text-text"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={choice.isCorrect}
                      onChange={(e) => updateChoice(question.key, choice.key, { isCorrect: e.target.checked })}
                      className="accent-[var(--color-success)]"
                    />
                    Correct
                  </label>
                  <input
                    type="text"
                    value={choice.text}
                    onChange={(e) => updateChoice(question.key, choice.key, { text: e.target.value })}
                    maxLength={QUIZ_LIMITS.choiceMax}
                    className={inputClass}
                    placeholder={`Choice ${cIndex + 1}`}
                  />
                  <button
                    type="button"
                    aria-label={`Remove choice ${cIndex + 1}`}
                    disabled={question.choices.length <= QUIZ_LIMITS.minChoices}
                    onClick={() =>
                      updateQuestion(question.key, {
                        choices: question.choices.filter((c) => c.key !== choice.key),
                      })
                    }
                    className="shrink-0 p-2 rounded-lg text-text-muted hover:text-red-400 transition-colors disabled:opacity-30 disabled:hover:text-text-muted"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {question.choices.length < QUIZ_LIMITS.maxChoices && (
                <button
                  type="button"
                  onClick={() => updateQuestion(question.key, { choices: [...question.choices, newChoiceDraft()] })}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-text transition-colors"
                >
                  <Plus size={13} /> Add choice
                </button>
              )}
            </div>

            <textarea
              value={question.explanation}
              onChange={(e) => updateQuestion(question.key, { explanation: e.target.value })}
              rows={2}
              maxLength={QUIZ_LIMITS.explanationMax}
              className={`${inputClass} resize-y text-sm`}
              placeholder="Explanation shown after submitting (optional)"
            />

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

      {showErrors && validation.quizError && (
        <p className="text-xs text-red-400">{validation.quizError}</p>
      )}

      <button
        type="button"
        disabled={!canAddQuestion}
        onClick={() => onChange([...questions, newQuestionDraft()])}
        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-dashed border-border py-3 text-sm font-medium text-text-muted hover:border-primary hover:text-primary transition-colors disabled:opacity-40 disabled:hover:border-border disabled:hover:text-text-muted"
      >
        <Plus size={15} /> {canAddQuestion ? "Add question" : `Maximum of ${QUIZ_LIMITS.maxQuestions} questions`}
      </button>
    </div>
  );
}
