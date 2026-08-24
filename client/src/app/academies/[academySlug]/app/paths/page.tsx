"use client";

import { Suspense, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import api from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { usePaths } from "@/lib/hooks/usePaths";
import { useProgress, toFloorMapFloors } from "@/lib/hooks/useProgress";
import PathsSection from "@/components/academy/PathsSection";
import FloorMap, { PATH_THEMES } from "@/components/academy/FloorMap";

function PathsPageContent() {
  const { user, refreshUser } = useAuth();
  const searchParams = useSearchParams();
  const queryClient = useQueryClient();
  const requestedPathId = searchParams.get("path");
  const [switchingPath, setSwitchingPath] = useState(false);

  // A "Continue"/enrolled-path card elsewhere can link here with ?path=<id>
  // to make that path active before the floor map renders.
  useEffect(() => {
    if (!user || !requestedPathId) return;
    if (requestedPathId === user.activePathId) return;
    if (!user.enrolledPaths.includes(requestedPathId)) return;

    api.put("/users/me/active-path", { activePathId: requestedPathId }).then(() => {
      refreshUser();
      queryClient.invalidateQueries({ queryKey: ["progress"] });
    });
  }, [requestedPathId, user, refreshUser, queryClient]);

  const { data: paths } = usePaths();
  const { data: progress, isLoading: progressLoading } = useProgress(
    user?.activePathId
  );
  const activePath = paths?.find((p) => p._id === user?.activePathId);

  if (!user) return null;

  if (user.enrolledPaths.length === 0) {
    return (
      <div className="p-8">
        <h1 className="text-3xl font-bold text-white mb-2">Choose a path</h1>
        <p className="text-[#737373] mb-6">
          Pick a universe to start your journey.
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
            ← Back
          </button>
        </div>
        <PathsSection mode="select" onSelected={() => setSwitchingPath(false)} />
      </div>
    );
  }

  if (progressLoading) {
    return <p className="p-8 text-[#737373]">Loading your progress...</p>;
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between px-6 pt-2">
        <h1 className="text-2xl font-bold text-white">Your Paths</h1>
        <button
          onClick={() => setSwitchingPath(true)}
          className="text-sm text-[#7C3AED] hover:underline"
        >
          Switch Path
        </button>
      </div>

      <FloorMap
        floors={progress?.floors ? toFloorMapFloors(progress.floors) : []}
        title={`Your ${activePath?.name ?? "Learning"} Journey`}
        subtitle="You don't just learn. You climb."
        theme={activePath ? PATH_THEMES[activePath.slug] : undefined}
      />
    </div>
  );
}

export default function PathsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-[#737373]">Loading...</p>}>
      <PathsPageContent />
    </Suspense>
  );
}
