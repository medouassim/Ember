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
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";

type User = {
  username: string;
  role: "student" | "instructor" | "owner";
  rank: string;
  xp: number;
};

export default function Sidebar({
  user,
  academySlug,
}: {
  user: User;
  academySlug: string;
}) {
  const { logout } = useAuth();
  const pathname = usePathname();
  const base = `/academies/${academySlug}/app`;

  const navItems = [
    { href: `${base}/dashboard`, label: "Dashboard", icon: LayoutDashboard, show: true },
    { href: `${base}/paths`, label: "Paths", icon: Map, show: user.role === "student" },
    { href: `${base}/leaderboard`, label: "Leaderboard", icon: Trophy, show: user.role === "student" },
    { href: `${base}/instructor/lessons`, label: "My Lessons", icon: BookOpen, show: user.role === "instructor" || user.role === "owner" },
    { href: `${base}/instructor/paths/new`, label: "Create Path", icon: Compass, show: user.role === "instructor" || user.role === "owner" },
    { href: `${base}/profile`, label: "Profile", icon: UserIcon, show: true },
  ];

  return (
    <aside className="w-24 shrink-0 bg-[#1A1A1A] border-r border-[#2E2E2E] flex flex-col items-center py-6">
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-sm mb-6"
        style={{ background: "linear-gradient(135deg, #7C3AED, #E14011)" }}
      >
        C
      </div>

      <div className="flex flex-col items-center gap-2 mb-8 px-2 text-center">
        <div className="w-10 h-10 rounded-full bg-[#2E2E2E] flex items-center justify-center text-[#D4D4D4] font-semibold text-sm uppercase">
          {user.username.slice(0, 2)}
        </div>
        <div>
          <p className="text-white text-xs font-semibold truncate max-w-[80px]" title={user.username}>
            {user.username}
          </p>
          <p className="text-[10px] text-[#737373] capitalize">
            {user.role === "student" ? user.rank : user.role}
          </p>
        </div>
      </div>

      <nav className="flex-1 flex flex-col items-center gap-3">
        {navItems
          .filter((item) => item.show)
          .map((item) => {
            const isActive = pathname?.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 w-[76px] py-2.5 rounded-xl text-[11px] font-medium transition-colors ${
                  isActive
                    ? "bg-[#7C3AED]/15 text-[#A78BFA]"
                    : "text-[#737373] hover:bg-[#242424] hover:text-[#D4D4D4]"
                }`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span>{item.label}</span>
              </Link>
            );
          })}
      </nav>

      <button
        onClick={logout}
        className="flex flex-col items-center gap-1 w-[76px] py-2.5 mt-4 rounded-xl text-[11px] text-[#737373] hover:text-white hover:bg-[#242424] transition-colors"
      >
        <LogOut size={18} />
        <span>Log out</span>
      </button>
    </aside>
  );
}
