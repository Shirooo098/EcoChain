import { useMemo, useState } from "react";
import { Bell } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";

import { AnalyticsToolbar } from "@/components/analytics-reports/analytics-toolbar";
import { MaterialRecoveryChart } from "@/components/analytics-reports/material-recovery-chart";
import { EfficiencyMetrics } from "@/components/analytics-reports/efficiency-metrics";

import type { EfficiencyMetric, MonthlyRecovery } from "@/types/analytics";

const RECOVERY_DATA: MonthlyRecovery[] = [
  { month: "Jan", plastic: 420, paper: 380, glass: 180, metal: 90 },
  { month: "Feb", plastic: 380, paper: 340, glass: 160, metal: 80 },
  { month: "Mar", plastic: 520, paper: 600, glass: 260, metal: 140 },
  { month: "Apr", plastic: 300, paper: 420, glass: 180, metal: 100 },
  { month: "May", plastic: 340, paper: 440, glass: 190, metal: 110 },
  { month: "Jun", plastic: 360, paper: 420, glass: 200, metal: 110 },
];

const EFFICIENCY_METRICS: EfficiencyMetric[] = [
  { label: "AI Classification Accuracy", value: 94.2, tone: "success" },
  { label: "Contamination Rate", value: 5.8, tone: "warning" },
  { label: "Kiosk Uptime", value: 98.5, tone: "success" },
];

const BARANGAY_OPTIONS = [
  "Barangay San Roque",
  "Barangay Poblacion",
  "Barangay Sta. Cruz",
];

export function AnalyticsReportPage() {
  const [period, setPeriod] = useState("last-6-months");
  const [barangay, setBarangay] = useState("all");

  const filteredData = useMemo(() => RECOVERY_DATA, [period, barangay]);

  function handleExport() {
    console.log("Export CSV", { period, barangay });
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <header className="flex items-center justify-between border-b px-6 py-4">
        <h1 className="text-lg font-semibold text-foreground">
          Analytics and Reports
        </h1>

        <button
          type="button"
          className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          aria-label="Notifications"
        >
          <Bell className="size-5" />
          <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
        </button>
      </header>

      <main className="flex flex-col gap-6 px-6 py-6">
        <AnalyticsToolbar
          period={period}
          onPeriodChange={setPeriod}
          barangay={barangay}
          onBarangayChange={setBarangay}
          barangayOptions={BARANGAY_OPTIONS}
          onExport={handleExport}
        />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <MaterialRecoveryChart data={filteredData} />
          <EfficiencyMetrics metrics={EFFICIENCY_METRICS} />
        </div>
      </main>
    </div>
  );
}
