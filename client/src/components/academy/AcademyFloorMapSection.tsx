"use client";

import { useOptionalUser } from "@/lib/hooks/useOptionalUser";
import { usePaths } from "@/lib/hooks/usePaths";
import { usePathProgress } from "@/lib/hooks/usePathProgress";
import FloorMap from "@/components/academy/FloorMap";
import { pathTheme } from "@/lib/pathTheme";

export default function AcademyFloorMapSection() {
  const { isLoggedIn, user } = useOptionalUser();
  // Learning state arrives nested on the user from /users/me.
  const activePathId = user?.studentProfile?.activePathId ?? null;
  const { data: paths } = usePaths(isLoggedIn);
  const { data: progress, isLoading } = usePathProgress(
    isLoggedIn ? activePathId : null
  );

  if (!isLoggedIn || !activePathId || isLoading || !progress) return null;
  if (progress.floors.length === 0) return null;

  const activePath = paths?.find((p) => p._id === activePathId);

  return (
    <FloorMap
      progress={progress}
      title={`Your ${activePath?.name ?? "Learning"} Journey`}
      subtitle="You don't just learn. You climb."
      theme={pathTheme(activePath)}
    />
  );
}
