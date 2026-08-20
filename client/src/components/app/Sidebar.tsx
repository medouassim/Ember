"use client";

import Link from "next/link";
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
  const base = `/academies/${academySlug}/app`;

  return (
    <aside className="w-64 bg-[#1A1A1A] border-r border-[#2E2E2E] p-4 flex flex-col">
      <div className="mb-6">
        <p className="text-white font-semibold">{user.username}</p>
        <p className="text-xs text-[#737373]">
          {user.role === "student" ? user.rank : user.role}
        </p>
      </div>

      <nav className="flex-1 space-y-1">
        <Link
          href={`${base}/dashboard`}
          className="block px-3 py-2 rounded-lg text-sm text-[#D4D4D4] hover:bg-[#242424] transition-colors"
        >
          Dashboard
        </Link>

        {user.role === "student" && (
          <Link
            href={`${base}/leaderboard`}
            className="block px-3 py-2 rounded-lg text-sm text-[#D4D4D4] hover:bg-[#242424] transition-colors"
          >
            Leaderboard
          </Link>
        )}

        {(user.role === "instructor" || user.role === "owner") && (
          <Link
            href={`${base}/instructor/lessons`}
            className="block px-3 py-2 rounded-lg text-sm text-[#D4D4D4] hover:bg-[#242424] transition-colors"
          >
            My Lessons
          </Link>
        )}

        <Link
          href={`${base}/profile`}
          className="block px-3 py-2 rounded-lg text-sm text-[#D4D4D4] hover:bg-[#242424] transition-colors"
        >
          Profile
        </Link>
      </nav>

      <button
        onClick={logout}
        className="text-sm text-[#737373] hover:text-white text-left"
      >
        Log out
      </button>
    </aside>
  );
}