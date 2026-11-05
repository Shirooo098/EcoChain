import { Award, Medal, Trophy, type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Avatar } from "@/components/ui/avatar";

import type { LeaderboardUser } from "@/types/leaderboard";

interface TopPerformersProps {
  entries: LeaderboardUser[];
}

export function TopPerformers({ entries }: TopPerformersProps) {
  const [first, second, third] = entries;

  if (!first || !second || !third) return null;

  return (
    <Card>
      <CardContent className="pt-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Trophy className="size-4 text-amber-500" />
          Top Performers
        </div>

        <div className="grid grid-cols-3 gap-4">
          <PodiumCard entry={second} icon={Medal} tone="silver" />
          <PodiumCard entry={first} icon={Trophy} tone="gold" highlighted />
          <PodiumCard entry={third} icon={Award} tone="bronze" />
        </div>
      </CardContent>
    </Card>
  );
}

function PodiumCard({
  entry,
  icon: Icon,
  tone,
  highlighted,
}: {
  entry: LeaderboardUser;
  icon: LucideIcon;
  tone: "gold" | "silver" | "bronze";
  highlighted?: boolean;
}) {
  const cardTone = {
    gold: "bg-amber-50 border-amber-300",
    silver: "bg-muted/60 border-border",
    bronze: "bg-orange-50 border-orange-200",
  }[tone];

  const iconTone = {
    gold: "bg-amber-400 text-amber-950",
    silver: "bg-zinc-300 text-zinc-900",
    bronze: "bg-orange-300 text-orange-950",
  }[tone];

  return (
    <div
      className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-center ${cardTone} ${
        highlighted ? "ring-2 ring-amber-300" : ""
      }`}
    >
      <span className={`flex size-8 items-center justify-center rounded-full ${iconTone}`}>
        <Icon className="size-4" />
      </span>
      <Avatar
        src={entry.avatar ?? undefined}
        alt=""
        fallback={entry.name.slice(0, 1)}
        className="size-14"
      />
      <div>
        <p className="text-sm font-semibold text-foreground">{entry.name}</p>
        <p className="text-xs text-muted-foreground">{entry.barangay || "Not shared"}</p>
      </div>
      <p className="text-lg font-bold text-foreground">{entry.points.toLocaleString()}</p>
      <p className="text-xs text-muted-foreground">points</p>
    </div>
  );
}
