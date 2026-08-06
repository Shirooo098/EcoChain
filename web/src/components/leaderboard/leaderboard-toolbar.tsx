import { Download } from "lucide-react";

import { Button } from "@/components/ui/button";

import type { LeaderboardPeriod } from "@/types/leaderboard";

const PERIODS: { value: LeaderboardPeriod; label: string }[] = [
  { value: "this-week", label: "This week" },
  { value: "this-month", label: "This month" },
  { value: "all-time", label: "All Time" },
];

interface LeaderboardToolbarProps {
  period: LeaderboardPeriod;
  onPeriodChange: (period: LeaderboardPeriod) => void;
  onExport: () => void;
}

export function LeaderboardToolbar({
  period,
  onPeriodChange,
  onExport,
}: LeaderboardToolbarProps) {
  return (
    <div className="flex items-center gap-2">
      <div className="inline-flex items-center gap-1 rounded-lg border p-1">
        {PERIODS.map((p) => (
          <button
            key={p.value}
            type="button"
            onClick={() => onPeriodChange(p.value)}
            className={
              period === p.value
                ? "rounded-md bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700"
                : "rounded-md px-3 py-1 text-xs font-medium text-muted-foreground hover:bg-accent"
            }
          >
            {p.label}
          </button>
        ))}
      </div>

      <Button variant="outline" size="sm" onClick={onExport} className="gap-2">
        <Download className="size-4" />
        Export
      </Button>
    </div>
  );
}
