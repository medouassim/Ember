import { Suspense } from "react";
import LessonForm from "@/components/instructor/LessonForm";

export default function NewLessonPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-6">
        Create a Lesson
      </h1>
      {/* LessonForm reads ?pathId/&floorId presets via useSearchParams. */}
      <Suspense fallback={<p className="text-text-muted">Loading...</p>}>
        <LessonForm />
      </Suspense>
    </div>
  );
}
