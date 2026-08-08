import type { LeaderboardView } from "@/types/leaderboard";

interface LeaderboardTabsProps {
  view: LeaderboardView;
  onViewChange: (view: LeaderboardView) => void;
}

const TABS: { value: LeaderboardView; label: string }[] = [
  { value: "individual", label: "Individual" },
  { value: "school", label: "School" },
  { value: "barangay", label: "Barangay" },
];

export function LeaderboardTabs({ view, onViewChange }: LeaderboardTabsProps) {
  return (
    <div className="inline-flex items-center gap-1 rounded-lg bg-muted p-1">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onViewChange(tab.value)}
          className={
            view === tab.value
              ? "rounded-md bg-foreground px-4 py-1.5 text-sm font-medium text-background"
              : "rounded-md px-4 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
          }
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
