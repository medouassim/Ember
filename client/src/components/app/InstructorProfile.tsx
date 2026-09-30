"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, BookOpen, Compass } from "lucide-react";
import { useMyLessons } from "@/lib/hooks/useMyLessons";
import { usePaths } from "@/lib/hooks/usePaths";
import ProfileIdentityCard from "./ProfileIdentityCard";
import AccountInfoCard from "./AccountInfoCard";
import type { User } from "@/lib/auth-context";

export default function InstructorProfile({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { data: lessons, isLoading } = useMyLessons();
  const { data: paths } = usePaths();

  // "Contributed to" = every path this instructor has authored a lesson in,
  // which isn't the same as the paths they created.
  const lessonsPerPath = new Map<string, number>();
  for (const lesson of lessons ?? []) {
    lessonsPerPath.set(lesson.pathId, (lessonsPerPath.get(lesson.pathId) ?? 0) + 1);
  }

  const contributedPaths = [...lessonsPerPath.entries()]
    .map(([pathId, count]) => ({
      pathId,
      count,
      name: paths?.find((p) => p._id === pathId)?.name ?? "Unknown path",
    }))
    .sort((a, b) => b.count - a.count);

  const stats = [
    { label: "Lessons created", value: lessons?.length ?? 0, icon: BookOpen },
    { label: "Paths contributed to", value: contributedPaths.length, icon: Compass },
  ];

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <ProfileIdentityCard
        user={user}
        eyebrow="Instructor profile"
        badge={<span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary">{user.role}</span>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
        <div className="space-y-6">
          <section className="grid sm:grid-cols-2 gap-4">
            {stats.map(({ label, value, icon: Icon }) => (
              <div key={label} className="group relative overflow-hidden rounded-2xl border border-border bg-surface/70 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40">
                <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-primary/5 blur-2xl group-hover:bg-primary/15" />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-3xl font-bold tracking-tight text-white">{isLoading ? "…" : value}</p>
                    <p className="mt-1 text-sm text-text-muted">{label}</p>
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={19} /></div>
                </div>
              </div>
            ))}
          </section>

          <section className="rounded-3xl border border-border bg-surface/70 p-6 md:p-7">
            <div className="flex items-center justify-between gap-4 mb-5">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-1">Teaching</p>
                <h2 className="text-lg font-bold text-white">Paths you&apos;ve contributed to</h2>
              </div>
              <Link href={`/academies/${academySlug}/app/instructor/lessons`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-white transition-colors shrink-0">
                My lessons <ArrowRight size={15} />
              </Link>
            </div>

            {contributedPaths.length === 0 ? (
              <p className="text-sm text-text-muted italic">
                {isLoading ? "Loading your contributions…" : "You haven't created any lessons yet."}
              </p>
            ) : (
              <div className="space-y-3">
                {contributedPaths.map(({ pathId, name, count }) => (
                  <div key={pathId} className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-background/40 p-4">
                    <span className="text-sm font-semibold text-white truncate">{name}</span>
                    <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                      {count} {count === 1 ? "lesson" : "lessons"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <AccountInfoCard user={user} />
      </div>
    </div>
  );
}
