"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Crown, Settings } from "lucide-react";
import { useAcademy } from "@/lib/academy-context";
import ProfileIdentityCard from "./ProfileIdentityCard";
import AccountInfoCard from "./AccountInfoCard";
import type { User } from "@/lib/auth-context";

export default function OwnerProfile({ user }: { user: User }) {
  const params = useParams();
  const academySlug = params.academySlug as string;
  const academy = useAcademy();

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto">
      <ProfileIdentityCard
        user={user}
        eyebrow="Owner profile"
        badge={<span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold capitalize text-primary"><Crown size={12} /> {user.role}</span>}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] items-start">
        <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-surface p-6 md:p-8">
          <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
          <div className="relative">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-primary font-semibold">
              <Crown size={15} /> You own {academy.name}
            </div>
            <p className="mt-4 text-lg font-bold text-white">This page is about you, not your academy.</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-text-muted">
              Your bio, interests, and avatar are personal — they follow you as a person. Your
              academy&apos;s name, tagline, and theme live separately in Academy Settings.
            </p>
            <Link
              href={`/academies/${academySlug}/app/settings`}
              className="mt-6 inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white text-sm transition-all hover:-translate-y-0.5"
              style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
            >
              <Settings size={16} /> Go to Academy Settings <ArrowRight size={15} />
            </Link>
          </div>
        </section>

        <AccountInfoCard
          user={user}
          footer={
            <Link
              href={`/academies/${academySlug}/app/settings`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-white transition-colors"
            >
              Academy settings <ArrowRight size={15} />
            </Link>
          }
        />
      </div>
    </div>
  );
}
