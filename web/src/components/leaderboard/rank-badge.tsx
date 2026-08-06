interface RankBadgeProps {
  rank: number;
}

export function RankBadge({ rank }: RankBadgeProps) {
  const tone =
    rank === 1
      ? "bg-amber-400 text-amber-950"
      : rank === 2
        ? "bg-zinc-300 text-zinc-900"
        : rank === 3
          ? "bg-orange-300 text-orange-950"
          : "bg-muted text-muted-foreground";

  return (
    <span
      className={`flex size-6 items-center justify-center rounded-full text-xs font-semibold ${tone}`}
    >
      {rank}
    </span>
  );
}
