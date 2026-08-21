import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";

import { LeaderboardToolbar } from "@/components/leaderboard/leaderboard-toolbar";
import { TopPerformers } from "@/components/leaderboard/top-performers";
import { IndividualTable } from "@/components/leaderboard/individual-table";

import { fetchIndividualLeaderboard } from "@/lib/leaderboard-api";

import type { IndividualEntry, LeaderboardPeriod } from "@/types/leaderboard";

export function LeaderboardPage() {
  const navigate = useNavigate();
  const [period, setPeriod] = useState<LeaderboardPeriod>("this-month");
  const [query, setQuery] = useState("");

  const [individualData, setIndividualData] = useState<IndividualEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setLoadError(null);
      try {
        const entries = await fetchIndividualLeaderboard(50);
        if (!cancelled) setIndividualData(entries);
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : "Failed to load leaderboard.");
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSignOut() {
    await authClient.signOut();
    navigate("/login", { replace: true });
  }

  function handleExport() {
    // Wire to a real CSV/report export endpoint once it exists.
    console.log("Export leaderboard", { period });
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <div className="flex items-center justify-between gap-4 border-b bg-card px-6 py-4">
        <h1 className="whitespace-nowrap text-lg font-semibold text-foreground">Leaderboard</h1>

        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input placeholder="Search kiosks, users..." className="pl-9" />
        </div>

        <button
          type="button"
          className="relative rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-4" />
          <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive" />
        </button>
      </div>

      <main className="flex flex-col gap-6 px-6 py-6">
        <div className="flex flex-wrap items-center justify-end gap-4">
          <LeaderboardToolbar period={period} onPeriodChange={setPeriod} onExport={handleExport} />
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">Loading leaderboard…</p>}
        {loadError && <p className="text-sm text-destructive">{loadError}</p>}
        {!isLoading && !loadError && <TopPerformers entries={individualData} />}

        <div className="rounded-xl border bg-card p-4">
          {!isLoading && !loadError && (
            <IndividualTable entries={individualData} query={query} onQueryChange={setQuery} />
          )}
        </div>
      </main>
    </div>
  );
}