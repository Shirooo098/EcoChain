import { Award, Medal, Trophy, type LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import type { IndividualEntry } from "@/types/leaderboard";

interface TopPerformersProps {
  entries: IndividualEntry[]; // needs at least ranks 1-3 present
}

export function TopPerformers({ entries }: TopPerformersProps) {
  const first = entries.find((e) => e.rank === 1);
  const second = entries.find((e) => e.rank === 2);
  const third = entries.find((e) => e.rank === 3);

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
  entry: IndividualEntry;
  icon: LucideIcon;
  tone: "gold" | "silver" | "bronze";
  highlighted?: boolean;
}) {
  // Gold/bronze cards always sit on a light background regardless of the
  // app's theme, so their text uses fixed dark colors instead of the
  // theme-aware foreground tokens (which turn white in dark mode and
  // become invisible on these light cards). Silver keeps the theme tokens
  // since its background (bg-muted) already adapts with the theme.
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

  const nameTextTone = {
    gold: "text-amber-950",
    silver: "text-foreground",
    bronze: "text-orange-950",
  }[tone];

  const subTextTone = {
    gold: "text-amber-800/80",
    silver: "text-muted-foreground",
    bronze: "text-orange-800/80",
  }[tone];

  const pointsTextTone = {
    gold: "text-amber-950",
    silver: "text-foreground",
    bronze: "text-orange-950",
  }[tone];

  const avatarTone = {
    gold: "bg-amber-200/70",
    silver: "bg-muted",
    bronze: "bg-orange-200/70",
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
      <div className={`size-14 rounded-full ${avatarTone}`} />
      <div>
        <p className={`text-sm font-semibold ${nameTextTone}`}>{entry.name}</p>
        <p className={`text-xs ${subTextTone}`}>{entry.barangay}</p>
      </div>
      <p className={`text-lg font-bold ${pointsTextTone}`}>{entry.points.toLocaleString()}</p>
      <p className={`text-xs ${subTextTone}`}>points</p>
    </div>
  );
}