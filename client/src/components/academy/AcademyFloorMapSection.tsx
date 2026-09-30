"use client";

import { useOptionalUser } from "@/lib/hooks/useOptionalUser";
import { usePaths } from "@/lib/hooks/usePaths";
import { useProgress, toFloorMapFloors } from "@/lib/hooks/useProgress";
import FloorMap, { PATH_THEMES } from "@/components/academy/FloorMap";

export default function AcademyFloorMapSection() {
  const { isLoggedIn, user } = useOptionalUser();
  // Learning state arrives nested on the user from /users/me.
  const activePathId = user?.studentProfile?.activePathId ?? null;
  const { data: paths } = usePaths();
  const { data: progress, isLoading } = useProgress(
    isLoggedIn ? activePathId : null
  );

  if (!isLoggedIn || !activePathId || isLoading) return null;

  const floors = progress?.floors ? toFloorMapFloors(progress.floors) : [];
  if (floors.length === 0) return null;

  const activePath = paths?.find((p) => p._id === activePathId);

  return (
    <FloorMap
      floors={floors}
      pathId={activePathId}
      title={`Your ${activePath?.name ?? "Learning"} Journey`}
      subtitle="You don't just learn. You climb."
      theme={activePath ? PATH_THEMES[activePath.slug] : undefined}
    />
  );
}
