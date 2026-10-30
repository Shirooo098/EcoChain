import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { AnalyticsToolbar } from "@/components/analytics-reports/analytics-toolbar";
import { MaterialRecoveryChart } from "@/components/analytics-reports/material-recovery-chart";
import { EfficiencyMetrics } from "@/components/analytics-reports/efficiency-metrics";

import type { EfficiencyMetric, MonthlyRecovery } from "@/types/analytics";
import { PageShell } from "@/components/layout/page-shell";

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

  // Demo only: filters don't change the sample data yet.
  const filteredData = RECOVERY_DATA;

  function handleExport() {
    const lines = [
      "# DEMO SAMPLE DATA - not real kiosk figures",
      "month,plastic_kg,paper_kg,glass_kg,metal_kg",
      ...filteredData.map((r) => [r.month, r.plastic, r.paper, r.glass, r.metal].join(",")),
    ];

    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "material-recovery-demo.csv";
    document.body.append(link);
    link.click();
    link.remove();
    // revoking synchronously can cancel the download in some browsers
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <PageShell
      title="Analytics and Reports"
      badge={<Badge variant="outline">Demo data</Badge>}
      description="Sample figures for demonstration. Filters don't change the numbers until kiosk data is connected."
    >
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
    </PageShell>
  );
}
