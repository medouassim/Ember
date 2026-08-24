import { getRankColor } from "@/lib/rank";

export default function RankBadge({
  rank,
  size = "md",
}: {
  rank: string;
  size?: "sm" | "md";
}) {
  const color = getRankColor(rank);

  return (
    <span
      className={`inline-flex items-center rounded-full font-semibold capitalize ${
        size === "sm" ? "text-[10px] px-2 py-0.5" : "text-xs px-3 py-1"
      }`}
      style={{ background: `${color}22`, color }}
    >
      {rank}
    </span>
  );
}
