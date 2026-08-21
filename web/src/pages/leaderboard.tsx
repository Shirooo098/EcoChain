import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Search } from "lucide-react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { authClient } from "@/lib/auth-client";
import { Input } from "@/components/ui/input";

import { LeaderboardTabs } from "@/components/leaderboard/leaderboard-tabs";
import { LeaderboardToolbar } from "@/components/leaderboard/leaderboard-toolbar";
import { TopPerformers } from "@/components/leaderboard/top-performers";
import { IndividualTable } from "@/components/leaderboard/individual-table";
import { SchoolTable } from "@/components/leaderboard/school-table";
import { BarangayTable } from "@/components/leaderboard/barangay-table";

import { fetchIndividualLeaderboard } from "@/lib/leaderboard-api";

import type {
  BarangayEntry,
  IndividualEntry,
  LeaderboardPeriod,
  LeaderboardView,
  SchoolEntry,
} from "@/types/leaderboard";

// School and Barangay views have no backing data model yet (no school table,
// no barangay-aggregate endpoint) — left as placeholders until that backend
// work exists. Individual view is wired to the real /api/v1/leaderboard endpoint.
const SCHOOL_DATA: SchoolEntry[] = [
  { rank: 1, name: "Maligaya High School", students: 412, points: 184520, trend: "up" },
  { rank: 2, name: "San Isidro National HS", students: 380, points: 162110, trend: "up" },
  { rank: 3, name: "Bagong Silang Elementary", students: 295, points: 128440, trend: "flat" },
  { rank: 4, name: "Rosario Integrated School", students: 220, points: 98320, trend: "down" },
  { rank: 5, name: "Sta. Cruz Academy", students: 188, points: 72190, trend: "up" },
];

const BARANGAY_DATA: BarangayEntry[] = [
  { rank: 1, name: "Brgy. San Isidro", activeUsers: 1840, points: 312540, trend: "up" },
  { rank: 2, name: "Brgy. Maligaya", activeUsers: 1520, points: 268920, trend: "up" },
  { rank: 3, name: "Brgy. Bagong Silang", activeUsers: 1390, points: 221180, trend: "flat" },
  { rank: 4, name: "Brgy. Rosario", activeUsers: 1102, points: 184550, trend: "down" },
  { rank: 5, name: "Brgy. Sta. Cruz", activeUsers: 884, points: 142730, trend: "up" },
];

export function LeaderboardPage() {
  const navigate = useNavigate();
  const [view, setView] = useState<LeaderboardView>("individual");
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

  function handleViewChange(next: LeaderboardView) {
    setView(next);
    setQuery(""); // each tab searches its own list; reset on switch
  }

  async function handleSignOut() {
    await authClient.signOut();
    navigate("/login", { replace: true });
  }

  function handleExport() {
    // Wire to a real CSV/report export endpoint once it exists.
    console.log("Export leaderboard", { view, period });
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
        <div className="flex flex-wrap items-center justify-between gap-4">
          <LeaderboardTabs view={view} onViewChange={handleViewChange} />
          <LeaderboardToolbar period={period} onPeriodChange={setPeriod} onExport={handleExport} />
        </div>

        {view === "individual" && isLoading && (
          <p className="text-sm text-muted-foreground">Loading leaderboard…</p>
        )}
        {view === "individual" && loadError && (
          <p className="text-sm text-destructive">{loadError}</p>
        )}
        {view === "individual" && !isLoading && !loadError && (
          <TopPerformers entries={individualData} />
        )}

        <div className="rounded-xl border bg-card p-4">
          {view === "individual" && !isLoading && !loadError && (
            <IndividualTable entries={individualData} query={query} onQueryChange={setQuery} />
          )}
          {view === "school" && (
            <SchoolTable entries={SCHOOL_DATA} query={query} onQueryChange={setQuery} />
          )}
          {view === "barangay" && (
            <BarangayTable entries={BARANGAY_DATA} query={query} onQueryChange={setQuery} />
          )}
        </div>
      </main>
    </div>
  );
}