"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, BookOpen, Compass, Plus, Sparkles } from "lucide-react";
import { useMyLessons } from "@/lib/hooks/useMyLessons";
import type { User } from "@/lib/auth-context";

export default function InstructorDashboard({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { data: lessons, isLoading } = useMyLessons();

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-5 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">Instructor workspace</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">Welcome back, {user.username}.</h1>
          <p className="mt-2 text-text-muted">You&apos;re shaping this academy as an instructor.</p>
        </div>
        <Link href={`/academies/${academySlug}/app/instructor/lessons/new`} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}><Plus size={18} /> Create a Lesson</Link>
      </header>

      <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-surface p-6 md:p-8 mb-8">
        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative grid gap-6 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-primary font-semibold"><Sparkles size={15} /> Your impact</div>
            <p className="mt-4 text-4xl font-bold tracking-tight text-white">{isLoading ? "…" : lessons?.length || 0}</p>
            <p className="mt-1 text-sm text-text-muted">lessons created for your learners</p>
          </div>
          <Link href={`/academies/${academySlug}/app/instructor/lessons`} className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-white transition-colors">Manage lessons <ArrowRight size={16} /></Link>
        </div>
      </section>

      <section>
        <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-2">Create something new</p>
        <h2 className="text-xl font-bold text-white mb-4">Build your academy</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Link href={`/academies/${academySlug}/app/instructor/lessons/new`} className="rounded-2xl border border-border bg-surface/70 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><BookOpen size={19} /></div><p className="mt-4 font-bold text-white">Create a lesson</p><p className="mt-1 text-sm text-text-muted">Give learners their next meaningful step.</p>
          </Link>
          <Link href={`/academies/${academySlug}/app/instructor/paths/new`} className="rounded-2xl border border-border bg-surface/70 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Compass size={19} /></div><p className="mt-4 font-bold text-white">Create a path</p><p className="mt-1 text-sm text-text-muted">Organize lessons into a learning journey.</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
