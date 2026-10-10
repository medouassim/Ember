"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import axios from "axios";
import { ChevronLeft } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { usePaths } from "@/lib/hooks/usePaths";
import { useMyLessons } from "@/lib/hooks/useMyLessons";
import PathForm from "@/components/instructor/PathForm";
import PathFloorsEditor from "@/components/instructor/PathFloorsEditor";
import UnlockRuleSelector from "@/components/instructor/UnlockRuleSelector";

function SectionCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={`${title}-heading`} className="space-y-4">
      <div>
        <h2 id={`${title}-heading`} className="text-xl font-bold text-text">{title}</h2>
        <p className="text-sm text-text-muted">{description}</p>
      </div>
      {children}
    </section>
  );
}

export default function EditPathPage() {
  const params = useParams();
  const router = useRouter();
  const academySlug = params.academySlug as string;
  const pathId = params.pathId as string;
  const lessonsHref = `/academies/${academySlug}/app/instructor/lessons`;

  const { user, loading: authLoading } = useAuth();
  const { data: paths, isLoading: pathsLoading, error } = usePaths();
  const { data: lessons } = useMyLessons();

  const path = paths?.find((p) => p._id === pathId);
  // Only the path's creator (an instructor) may edit it — the server enforces
  // this too (owners and other instructors get 403).
  const isCreator = !!user && user.role === "instructor" && !!path && path.createdBy === user._id;
  const resolved = !authLoading && !pathsLoading && !!paths;

  useEffect(() => {
    if (resolved && !isCreator) router.replace(lessonsHref);
  }, [resolved, isCreator, router, lessonsHref]);

  if (error) {
    return (
      <div className="p-8">
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 max-w-lg">
          {axios.isAxiosError(error)
            ? error.response?.data?.error || error.response?.data?.message || "Failed to load the path."
            : "Failed to load the path."}
        </p>
      </div>
    );
  }

  if (!resolved || !isCreator || !path) {
    return <p className="p-8 text-text-muted animate-pulse">Loading path...</p>;
  }

  const pathLessons = (lessons ?? []).filter((l) => l.pathId === path._id);

  return (
    <div className="p-8 max-w-3xl space-y-10">
      <div>
        <Link href={lessonsHref} className="inline-flex items-center gap-1.5 text-sm text-text-muted hover:text-text transition-colors mb-4">
          <ChevronLeft size={16} aria-hidden /> Back to My Lessons
        </Link>
        <h1 className="text-3xl font-bold text-text">Edit path</h1>
        <p className="text-text-muted mt-1">{path.name}</p>
      </div>

      <SectionCard title="Details" description="Name, description, colors and tags shown on the path card.">
        {/* Keyed so the form re-initialises if a different path is opened. */}
        <PathForm key={path._id} path={path} />
      </SectionCard>

      <SectionCard
        title="Floors"
        description="Group lessons into floors. Drag to reorder floors and lessons; changes save as you go."
      >
        <PathFloorsEditor path={path} lessons={pathLessons} academySlug={academySlug} />
      </SectionCard>

      <SectionCard title="Unlocking" description="When students can move on to the next floor.">
        <UnlockRuleSelector path={path} />
      </SectionCard>
    </div>
  );
}
