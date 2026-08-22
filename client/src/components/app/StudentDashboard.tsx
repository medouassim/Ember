"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import PathsSection from "@/components/academy/PathsSection";
import FloorMap, { PATH_THEMES } from "@/components/academy/FloorMap";
import { usePaths } from "@/lib/hooks/usePaths";

type User = {
  username: string;
  rank: string;
  xp: number;
  enrolledPaths: string[];
  activePathId: string | null;
};

type ProgressFloor = {
  floor: number;
  totalLessons: number;
  completedLessons: number;
  completed: boolean;
  lessons: { lesson: { xpReward: number }; completed: boolean }[];
};

function useProgress(pathId: string | null) {
  return useQuery<{ pathId: string; floors: ProgressFloor[] }>({
    queryKey: ["progress", pathId],
    queryFn: async () => {
      const res = await api.get(`/progress/${pathId}`);
      return res.data.data;
    },
    enabled: !!pathId, // only fetch if user has an active path
  });
}

// Adapts the backend's per-lesson progress shape into the summarized
// per-floor shape FloorMap renders (title/xp/status aren't stored anywhere,
// so they're derived here).
function toFloorMapFloors(progressFloors: ProgressFloor[]) {
  let currentAssigned = false;

  return progressFloors.map((f) => {
    const xp = f.lessons.reduce((sum, l) => sum + l.lesson.xpReward, 0);
    const earnedXp = f.lessons.reduce(
      (sum, l) => sum + (l.completed ? l.lesson.xpReward : 0),
      0
    );

    let status: "completed" | "current" | "locked";
    if (f.completed) {
      status = "completed";
    } else if (!currentAssigned) {
      status = "current";
      currentAssigned = true;
    } else {
      status = "locked";
    }

    return {
      number: f.floor,
      title: `Floor ${f.floor}`,
      lessons: f.totalLessons,
      completedLessons: f.completedLessons,
      xp,
      earnedXp,
      status,
    };
  });
}

export default function StudentDashboard({ user }: { user: User }) {
  const { data: progress, isLoading } = useProgress(user.activePathId);
  const { data: paths } = usePaths();
  const activePath = paths?.find((p) => p._id === user.activePathId);
  const [switchingPath, setSwitchingPath] = useState(false);

  if (!user.activePathId) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Welcome, {user.username} 🔥
        </h1>
        <p className="text-[#737373] mb-6">
          You haven't chosen a path yet.
        </p>
        <PathsSection mode="select" />
      </div>
    );
  }

  if (switchingPath) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-white">Explore Other Paths</h1>
          <button
            onClick={() => setSwitchingPath(false)}
            className="text-sm text-[#7C3AED] hover:underline"
          >
            ← Back to my dashboard
          </button>
        </div>
        <PathsSection mode="select" onSelected={() => setSwitchingPath(false)} />
      </div>
    );
  }

  if (isLoading) {
    return <p className="p-8 text-[#737373]">Loading your progress...</p>;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-1">
        <h1 className="text-3xl font-bold text-white">
          Welcome back, {user.username} 🔥
        </h1>
        <button
          onClick={() => setSwitchingPath(true)}
          className="text-sm text-[#7C3AED] hover:underline"
        >
          Switch Path
        </button>
      </div>
      <p className="text-[#737373] mb-6">
        {user.rank} · {user.xp} XP
      </p>

      <FloorMap
        floors={progress?.floors ? toFloorMapFloors(progress.floors) : []}
        title={`Your ${activePath?.name ?? "Learning"} Journey`}
        subtitle="You don't just learn. You climb."
        theme={activePath ? PATH_THEMES[activePath.slug] : undefined}
      />
    </div>
  );
}