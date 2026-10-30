import React, { useEffect, useState } from "react";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { KioskMapPreview } from "@/components/kiosk-monitoring/kiosk-map-preview";
import { KioskTable } from "@/components/kiosk-monitoring/kiosk-table";
import type { KioskEntry } from "@/components/kiosk-monitoring/kiosk-table";
import { api } from "@/lib/api";

// TODO: replace mock data with live API data once endpoints are available
const kiosksData: KioskEntry[] = [
  {
    id: "K-204",
    location: "San Isidro Plaza",
    status: "online",
    fillLevels: { plastic: 25, paperCardboard: 5, glass: 30, metal: 5 },
    lastSync: "Just now",
  },
  {
    id: "K-105",
    location: "Maligaya High School",
    status: "online",
    fillLevels: { plastic: 20, paperCardboard: 15, glass: 10, metal: 10 },
    lastSync: "2 mins ago",
  },
  {
    id: "K-302",
    location: "Bagong Silang Market",
    status: "offline",
    fillLevels: { plastic: 20, paperCardboard: 15, glass: 15, metal: 5 },
    lastSync: "4 hours ago",
  },
  {
    id: "K-401",
    location: "Rosario Transport Terminal",
    status: "maintenance",
    fillLevels: { plastic: 0, paperCardboard: 0, glass: 0, metal: 0 },
    lastSync: "1 day ago",
  },
  {
    id: "K-205",
    location: "San Isidro Covered Court",
    status: "online",
    fillLevels: { plastic: 20, paperCardboard: 15, glass: 5, metal: 0 },
    lastSync: "5 mins ago",
  },
];

export const KioskMonitoringPage: React.FC = () => {
  const [quarantine, setQuarantine] = useState<
    Array<{ id: string; kioskId: string; status: string; createdAt: string }>
  >([]);

  useEffect(() => {
    void api
      .getKioskQuarantine()
      .then((result) => setQuarantine(result.reservations))
      .catch(() => setQuarantine([]));
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader />

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <div className="space-y-1">
          <h2 className="ui-label text-2xl font-bold tracking-tight">
            Kiosk Monitoring
          </h2>

          <p className="ui-label text-muted-foreground">
            Live status and fill levels across all deployed kiosks.
          </p>
        </div>

        <KioskMapPreview kiosks={kiosksData} />

        <KioskTable kiosks={kiosksData} />
        <section className="rounded-xl border border-border bg-card p-5">
          <h3 className="font-semibold">Quarantined submissions</h3>
          {quarantine.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              No quarantined reservations.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {quarantine.map((item) => (
                <li key={item.id} className="flex justify-between text-sm">
                  <span>
                    {item.kioskId} · {item.id.slice(-6)}
                  </span>
                  <span>
                    {item.status} · {new Date(item.createdAt).toLocaleString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
};
