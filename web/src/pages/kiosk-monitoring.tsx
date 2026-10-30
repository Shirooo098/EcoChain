import React, { useEffect, useState } from "react";
import { KioskMapPreview } from "@/components/kiosk-monitoring/kiosk-map-preview";
import { KioskTable } from "@/components/kiosk-monitoring/kiosk-table";
import type { KioskEntry } from "@/components/kiosk-monitoring/kiosk-table";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { PageShell } from "@/components/layout/page-shell";
import { ListSkeleton } from "@/components/loading/skeletons";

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

  const [quarantineError, setQuarantineError] = useState<string | null>(null);
  const [quarantineLoading, setQuarantineLoading] = useState(true);

  useEffect(() => {
    void api
      .getKioskQuarantine()
      .then((result) => setQuarantine(result.reservations))
      .catch((err) => {
        console.error("Failed to load quarantined submissions:", err);
        setQuarantineError(
          err instanceof Error ? err.message : "Couldn't load quarantined submissions. Refresh the page to try again."
        );
      })
      .finally(() => setQuarantineLoading(false));
  }, []);

  return (
    <PageShell
      title="Kiosk Monitoring"
      badge={<Badge variant="outline">Demo data</Badge>}
      description="Status and fill levels across deployed kiosks. The map and table show sample kiosks until telemetry is connected; quarantined submissions are live."
    >

      <KioskMapPreview kiosks={kiosksData} />

      <KioskTable kiosks={kiosksData} />
      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold">Quarantined submissions</h2>
        {quarantineLoading ? (
          <div className="mt-4">
            <ListSkeleton label="Loading quarantined submissions" rows={3} />
          </div>
        ) : quarantineError ? (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {quarantineError}
          </p>
        ) : quarantine.length === 0 ? (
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
    </PageShell>
  );
};
