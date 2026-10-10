import { Types } from "mongoose";

// Pure (no DB access): decides the _id of each quiz question/choice and
// written question when a lesson is created or updated, so IDs stay stable
// across edits. Students' answers and stored submissions reference these IDs.
//
// - A client-supplied _id is kept only if it belongs to an existing item in
//   this lesson (choices: within the same, matched question).
// - Anything else — new items, unknown/forged IDs, IDs repeated within the
//   payload — gets a fresh ObjectId.
// - Items missing from the payload disappear, since the caller replaces the
//   whole quiz/written block.

type IdLike = { toString(): string };

export function makeIdPicker(existingIds: Iterable<IdLike>) {
  const existing = new Set(Array.from(existingIds, (id) => id.toString()));
  const used = new Set<string>();
  return (requested: string | undefined): Types.ObjectId => {
    if (requested && existing.has(requested) && !used.has(requested)) {
      used.add(requested);
      return new Types.ObjectId(requested);
    }
    return new Types.ObjectId();
  };
}

type QuizInput = {
  questions: {
    _id?: string;
    prompt: string;
    explanation?: string;
    choices: { _id?: string; text: string; isCorrect: boolean }[];
  }[];
};

type ExistingQuiz = {
  questions: { _id: IdLike; choices: { _id: IdLike }[] }[];
};

export function reconcileQuizIds(incoming: QuizInput, existing?: ExistingQuiz | null) {
  const existingQuestions = new Map(
    (existing?.questions ?? []).map((q) => [q._id.toString(), q])
  );
  const pickQuestionId = makeIdPicker(existingQuestions.keys());

  return {
    questions: incoming.questions.map((question) => {
      const _id = pickQuestionId(question._id);
      // Only a preserved question can preserve its choices' IDs.
      const matched = existingQuestions.get(_id.toString());
      const pickChoiceId = makeIdPicker(matched?.choices.map((c) => c._id) ?? []);
      return {
        ...question,
        _id,
        choices: question.choices.map((choice) => ({ ...choice, _id: pickChoiceId(choice._id) })),
      };
    }),
  };
}

type WrittenInput = {
  questions: { _id?: string; prompt: string; keyPoints: string[]; referenceAnswer?: string }[];
};

export function reconcileWrittenIds(
  incoming: WrittenInput,
  existing?: { questions: { _id: IdLike }[] } | null
) {
  const pickQuestionId = makeIdPicker((existing?.questions ?? []).map((q) => q._id));
  return {
    questions: incoming.questions.map((question) => ({
      ...question,
      _id: pickQuestionId(question._id),
    })),
  };
}

type FloorInput = { _id?: string; name: string; description?: string };

export function reconcileFloorIds(incoming: FloorInput[], existing?: { _id: IdLike }[] | null) {
  const pickFloorId = makeIdPicker((existing ?? []).map((f) => f._id));
  return incoming.map((floor) => ({ ...floor, _id: pickFloorId(floor._id) }));
}
