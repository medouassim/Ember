// Mirrors the rank thresholds in server/src/controllers/progress.controller.ts —
// the backend has no endpoint that returns these, so they're kept in sync by hand.
export const RANKS = [
  { name: "crasher", minXp: 0, color: "#737373" },
  { name: "glitcher", minXp: 100, color: "#3B82F6" },
  { name: "debugger", minXp: 300, color: "#22C55E" },
  { name: "builder", minXp: 700, color: "#F59E0B" },
  { name: "architect", minXp: 1500, color: "#7C3AED" },
] as const;

export function getRankColor(rank: string): string {
  return RANKS.find((r) => r.name === rank)?.color ?? "#7C3AED";
}

export function getRankProgress(xp: number) {
  let idx = 0;
  for (let i = RANKS.length - 1; i >= 0; i--) {
    if (xp >= RANKS[i].minXp) {
      idx = i;
      break;
    }
  }
  const current = RANKS[idx];
  const next = RANKS[idx + 1] ?? null;
  const progressPct = next
    ? Math.round(((xp - current.minXp) / (next.minXp - current.minXp)) * 100)
    : 100;

  return {
    rank: current.name,
    nextRank: next?.name ?? null,
    nextMinXp: next?.minXp ?? null,
    progressPct: Math.min(100, Math.max(0, progressPct)),
  };
}
