"use client";

import axios from "axios";
import { useAuth } from "@/lib/auth-context";
import { useLeaderboard } from "@/lib/hooks/useLeaderboard";
import RankBadge from "@/components/app/RankBadge";

export default function LeaderboardPage() {
  const { user } = useAuth();
  const { data: entries, isLoading, error } = useLeaderboard();

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-3xl font-bold text-white mb-1">Leaderboard</h1>
      <p className="text-[#737373] mb-6">Top students in your academy.</p>

      {isLoading && <p className="text-[#737373]">Loading leaderboard...</p>}

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2 mb-4">
          {axios.isAxiosError(error)
            ? error.response?.data?.message || "Failed to load leaderboard."
            : "Failed to load leaderboard."}
        </p>
      )}

      {entries && entries.length > 0 && (
        <div className="rounded-xl border border-[#2E2E2E] overflow-hidden">
          {entries.map((entry, i) => {
            const isMe = entry._id === user?._id;
            return (
              <div
                key={entry._id}
                className={`flex items-center gap-4 px-4 py-3 ${
                  i !== entries.length - 1 ? "border-b border-[#2E2E2E]" : ""
                } ${isMe ? "bg-[#7C3AED]/10" : "bg-[#1A1A1A]"}`}
              >
                <span className="w-6 text-center text-sm font-semibold text-[#737373]">
                  {i + 1}
                </span>
                <div className="w-8 h-8 rounded-full bg-[#2E2E2E] flex items-center justify-center text-xs font-semibold text-white uppercase shrink-0">
                  {entry.username.slice(0, 2)}
                </div>
                <span
                  className={`flex-1 text-sm font-medium truncate ${
                    isMe ? "text-[#A78BFA]" : "text-white"
                  }`}
                >
                  {entry.username}
                  {isMe && " (you)"}
                </span>
                <RankBadge rank={entry.rank} size="sm" />
                <span className="w-16 text-right text-sm font-semibold text-white">
                  {entry.xp} XP
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
