"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Map,
  Trophy,
  User as UserIcon,
  BookOpen,
  Compass,
  LogOut,
  UserPlus,
  ChevronRight,
  Flame,
} from "lucide-react";
import { useAuth, type User } from "@/lib/auth-context";
import { useAcademy } from "@/lib/academy-context";
import { academyInitial } from "@/lib/academyInitial";

export default function Sidebar({
  user,
  academySlug,
}: {
  user: User;
  academySlug: string;
}) {
  const { logout } = useAuth();
  const academy = useAcademy();
  const pathname = usePathname();
  const base = `/academies/${academySlug}/app`;

  const navItems = [
    { href: `${base}/dashboard`, label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: `${base}/paths`, label: "Paths", icon: Map, show: user.role === "student" },
    { href: `${base}/leaderboard`, label: "Leaderboard", icon: Trophy, show: user.role === "student" },
    { href: `${base}/instructor/lessons`, label: "My Lessons", icon: BookOpen, show: user.role === "instructor" },
    { href: `${base}/instructor/paths/new`, label: "Create Path", icon: Compass, show: user.role === "instructor" },
    { href: `${base}/instructor/team/new`, label: "Invite Instructor", icon: UserPlus, show: user.role === "owner" },
    { href: `${base}/profile`, label: "Profile", icon: UserIcon, show: true },
  ];

  return (
    <aside className="w-20 xl:w-64 shrink-0 bg-surface/90 backdrop-blur-xl border-r border-border flex flex-col p-3 xl:p-4 transition-[width] duration-300">
      <div className="flex items-center gap-3 px-1.5 py-2.5 mb-5">
        <div
          className="w-9 h-9 shrink-0 rounded-xl flex items-center justify-center text-white font-bold text-sm shadow-lg"
          style={{ background: "linear-gradient(135deg, var(--color-primary), var(--color-secondary))" }}
        >
          {academyInitial(academy.name)}
        </div>
        <div className="hidden xl:block min-w-0">
          <p className="font-bold tracking-tight text-text leading-tight truncate" title={academy.name}>
            {academy.name}
          </p>
        </div>
      </div>

      <div className="flex xl:flex-row flex-col items-center xl:items-start gap-2.5 mb-6 px-1.5 xl:py-3 xl:px-3 rounded-2xl xl:bg-background/45 xl:border xl:border-border">
        <div className="w-10 h-10 shrink-0 rounded-xl bg-border flex items-center justify-center text-[#D4D4D4] font-semibold text-sm uppercase">
          {user.username.slice(0, 2)}
        </div>
        <div className="hidden xl:block min-w-0">
          <p className="text-white text-sm font-semibold truncate" title={user.username}>
            {user.username}
          </p>
          <p className="text-xs text-text-muted capitalize flex items-center gap-1 mt-0.5">
            {user.role === "student" && <Flame size={12} className="text-primary" />}
            {user.role === "student"
              ? user.studentProfile?.rank ?? "crasher"
              : user.role}
          </p>
        </div>
      </div>

      <nav className="flex-1 flex flex-col gap-1.5">
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const isActive = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group flex items-center justify-center xl:justify-start gap-3 w-full px-2.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? "bg-primary/15 text-primary ring-1 ring-primary/25"
                    : "text-text-muted hover:bg-background hover:text-[#D4D4D4]"
                }`}
              >
                <Icon className="shrink-0" size={19} strokeWidth={isActive ? 2.5 : 2} />
                <span className="hidden xl:inline flex-1">{item.label}</span>
                <ChevronRight className={`hidden xl:block shrink-0 transition-opacity ${isActive ? "opacity-100" : "opacity-0 group-hover:opacity-60"}`} size={15} />
              </Link>
            );
          })}
      </nav>

      <button
        onClick={logout}
        className="flex items-center justify-center xl:justify-start gap-3 w-full px-2.5 py-2.5 mt-4 rounded-xl text-sm text-text-muted hover:text-white hover:bg-background transition-colors"
      >
        <LogOut className="shrink-0" size={18} />
        <span className="hidden xl:inline">Log out</span>
      </button>
    </aside>
  );
}
