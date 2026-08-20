"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type User = {
  username: string;
  rank: string;
  xp: number;
  house: string | null;
};

function useProgress(house: string | null) {
  return useQuery({
    queryKey: ["progress", house],
    queryFn: async () => {
      const res = await api.get(`/progress/${house}`);
      return res.data.data;
    },
    enabled: !!house, // only fetch if user has a house
  });
}

export default function StudentDashboard({ user }: { user: User }) {
  const { data: progress, isLoading } = useProgress(user.house);

  if (!user.house) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome, {user.username} 🔥
        </h1>
        <p className="text-[#737373] mb-6">
          You haven't chosen a path yet.
        </p>
        {/* Sorting Hat quiz goes here later */}
        <button className="px-5 py-2.5 rounded-lg font-semibold text-white bg-[#7C3AED]">
          Choose Your Path
        </button>
      </div>
    );
  }

  if (isLoading) {
    return <p className="p-8 text-[#737373]">Loading your progress...</p>;
  }

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-white mb-1">
        Welcome back, {user.username} 🔥
      </h1>
      <p className="text-[#737373] mb-6">
        {user.rank} · {user.xp} XP
      </p>

      <div>
        <h2 className="text-lg font-semibold text-white mb-4">
          Your Journey — {user.house}
        </h2>
        {progress?.floors?.map((floor: unknown) => (
          <div
            key={floor.floor}
            className="mb-3 p-4 rounded-lg bg-[#1A1A1A] border border-[#2E2E2E]"
          >
            <p className="text-white font-medium">
              Floor {floor.floor} — {floor.completedLessons}/{floor.totalLessons} lessons
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}