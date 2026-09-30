"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Activity, ArrowRight, BookOpen, Compass, Crown, GraduationCap, Settings, Sparkles, TrendingDown, TrendingUp, UserPlus, Users } from "lucide-react";
import { useAcademyOverview } from "@/lib/hooks/useAcademyOverview";
import { useAcademy } from "@/lib/academy-context";
import type { User } from "@/lib/auth-context";

export default function OwnerDashboard({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const { data: overview, isLoading } = useAcademyOverview();
  const academy = useAcademy();

  const isFreePlan = academy.plan === "free";
  const weekDelta = (overview?.newStudentsThisWeek ?? 0) - (overview?.newStudentsLastWeek ?? 0);

  const stats = [
    { label: "Instructors", value: overview?.instructorCount, icon: Users },
    { label: "Students", value: overview?.studentCount, icon: GraduationCap },
    { label: "Paths", value: overview?.pathCount, icon: Compass },
    { label: "Lessons", value: overview?.lessonCount, icon: BookOpen },
  ];
  const hasPositiveGrowth = weekDelta >= 0;

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto">
      <header className="flex flex-wrap items-end justify-between gap-5 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary mb-3">Owner workspace</p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">Welcome back, {user.username}.</h1>
          <p className="mt-2 text-text-muted">A bird&apos;s-eye view of your academy.</p>
        </div>
        <Link href={`/academies/${academySlug}/app/instructor/team/new`} className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white transition-all hover:-translate-y-0.5" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}><UserPlus size={18} /> Invite Instructor</Link>
      </header>

      <section className={`relative overflow-hidden rounded-3xl border ${isFreePlan ? "border-primary/30" : "border-border"} bg-surface p-6 md:p-7 flex flex-wrap items-center justify-between gap-6 mb-8`}>
        <div className="absolute -right-10 -top-12 h-48 w-48 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
        <div className="relative flex items-center gap-4">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary shrink-0"><Crown size={22} /></div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] font-semibold text-primary">Current plan</p>
            <p className="mt-1 text-2xl font-bold tracking-tight text-white capitalize">{academy.plan} plan</p>
            <p className="mt-1 text-sm text-text-muted">{isFreePlan ? "Unlock more room for your academy to grow." : "Your academy is ready to scale."}</p>
          </div>
        </div>
        {isFreePlan && (
          <Link href="#" className="relative inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:-translate-y-0.5 hover:shadow-lg" style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))", boxShadow: "0 10px 24px color-mix(in srgb, var(--color-primary) 20%, transparent)" }}>
            <Sparkles size={16} /> Upgrade to Premium <ArrowRight size={16} />
          </Link>
        )}
      </section>

      <section className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="group relative overflow-hidden rounded-2xl border border-border bg-surface/70 p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40">
            <div className="absolute -right-5 -top-5 h-20 w-20 rounded-full bg-primary/5 blur-2xl group-hover:bg-primary/15" />
            <div className="relative flex items-start justify-between gap-3">
              <div>
                <p className="text-3xl font-bold tracking-tight text-white">{isLoading ? "…" : value ?? 0}</p>
                <p className="mt-1 text-sm text-text-muted">{label}</p>
              </div>
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><Icon size={19} /></div>
            </div>
          </div>
        ))}
      </section>

      <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-surface p-6 md:p-8 mb-8">
        <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative grid gap-8 sm:grid-cols-2">
          <div className="rounded-2xl border border-border bg-background/30 p-5">
            <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.16em] text-primary font-semibold"><span className="flex items-center gap-2"><Sparkles size={15} /> Total XP earned</span><Activity size={16} /></div>
            <p className="mt-4 text-4xl font-bold tracking-tight text-white">{isLoading ? "…" : (overview?.totalXp ?? 0).toLocaleString()}</p>
            <p className="mt-1 text-sm text-text-muted">across every student in your academy</p>
            <div className="mt-5 flex h-8 items-end gap-1" aria-hidden="true">
              {[35, 50, 42, 68, 55, 78, 90].map((height, index) => <span key={index} className="flex-1 rounded-t-sm bg-primary/20" style={{ height: `${height}%`, opacity: 0.35 + index * 0.09 }} />)}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-background/30 p-5">
            <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.16em] text-primary font-semibold"><span className="flex items-center gap-2"><TrendingUp size={15} /> New students this week</span>{hasPositiveGrowth ? <TrendingUp size={16} /> : <TrendingDown size={16} />}</div>
            <p className="mt-4 text-4xl font-bold tracking-tight text-white">{isLoading ? "…" : overview?.newStudentsThisWeek ?? 0}</p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-text-muted">
              {hasPositiveGrowth ? <TrendingUp size={15} className="text-primary" /> : <TrendingDown size={15} className="text-text-muted" />}
              {isLoading
                ? "…"
                : `${weekDelta > 0 ? "+" : ""}${weekDelta} vs ${overview?.newStudentsLastWeek ?? 0} last week`}
            </p>
            <div className="mt-6 h-1.5 overflow-hidden rounded-full bg-border"><div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, Math.max(8, (overview?.newStudentsThisWeek ?? 0) * 12))}%` }} /></div>
          </div>
        </div>
      </section>

      <section>
        <p className="text-xs uppercase tracking-[0.16em] font-semibold text-text-muted mb-2">Administration</p>
        <h2 className="text-xl font-bold text-white mb-4">Run your academy</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Link href={`/academies/${academySlug}/app/instructor/team/new`} className="group relative overflow-hidden rounded-2xl border border-border bg-surface/70 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40">
            <div className="absolute right-5 top-5 text-text-muted opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"><ArrowRight size={19} /></div>
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><UserPlus size={20} /></div><p className="mt-5 font-bold text-white">Invite an instructor</p><p className="mt-1 max-w-sm text-sm leading-relaxed text-text-muted">Bring in someone to create paths and lessons.</p><p className="mt-5 text-sm font-semibold text-primary">Manage your team</p>
          </Link>
          <Link href={`/academies/${academySlug}/app/settings`} className="group relative overflow-hidden rounded-2xl border border-border bg-surface/70 p-6 transition-all hover:-translate-y-0.5 hover:border-primary/40">
            <div className="absolute right-5 top-5 text-text-muted opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100"><ArrowRight size={19} /></div>
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-primary/10 text-primary"><Settings size={20} /></div><p className="mt-5 font-bold text-white">Academy settings</p><p className="mt-1 max-w-sm text-sm leading-relaxed text-text-muted">Shape your academy&apos;s branding and theme.</p><p className="mt-5 text-sm font-semibold text-primary">Customize your academy</p>
          </Link>
        </div>
      </section>
    </div>
  );
}
