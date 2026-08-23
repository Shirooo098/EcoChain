import React, { useEffect, useState } from "react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { StatsOverview } from "@/components/dashboard/stats-overview";
import { CollectionTrendsChart } from "@/components/dashboard/collection-trends-chart";
import { WasteCompositionChart } from "@/components/dashboard/waste-composition-chart";
import { LiveActivityFeed } from "@/components/dashboard/live-activity-feed";
import { UserManagementSummary } from "@/components/dashboard/user-management-summary";
import { AuditLogSummary } from "@/components/dashboard/audit-log-summary";
import { ModulePlaceholderCard } from "@/components/dashboard/module-placeholder-card";
import { api } from "@/lib/api";
import type { UserEntry } from "@/types/user";
import type { AuditLogEntry } from "@/types/audit";
import {
  MapPin,
  Gift,
  QrCode,
  Trophy,
  BarChart3,
  Megaphone,
} from "lucide-react";

// TODO: replace remaining mock data with live API data once endpoints are available
const collectionTrendsData = [
  { month: "Jan", paperCardboard: 600, plastic: 300 },
  { month: "Feb", paperCardboard: 620, plastic: 250 },
  { month: "Mar", paperCardboard: 1100, plastic: 400 },
  { month: "Apr", paperCardboard: 650, plastic: 300 },
  { month: "May", paperCardboard: 600, plastic: 260 },
  { month: "Jun", paperCardboard: 620, plastic: 350 },
];

const wasteCompositionData = [
  { name: "Plastic", value: 40, color: "hsl(var(--primary))" },
  { name: "Paper/Cardboard", value: 30, color: "hsl(38 92% 50%)" },
  { name: "Glass", value: 20, color: "hsl(160 84% 39%)" },
  { name: "Metal", value: 10, color: "hsl(var(--muted-foreground))" },
];

const activityData = [
  {
    transactionId: "TX-1029",
    kiosk: "K-123 Sto. Nino",
    materials: ["Plastic", "Aluminum"],
    weight: "1.2",
    time: "2 hours ago",
  },
  {
    transactionId: "TX-1028",
    kiosk: "K-123 Sto. Nino",
    materials: ["Paper, Cardboard"],
    weight: "2.5",
    time: "4 days ago",
  },
  {
    transactionId: "TX-1027",
    kiosk: "K-123 Sto. Nino",
    materials: ["Glass Bottles"],
    weight: "3.1",
    time: "7 days ago",
  },
];

const otherModules = [
  {
    title: "Kiosk Monitoring",
    description: "Fill levels & map preview",
    href: "/kiosk-monitoring",
    icon: MapPin,
  },
  {
    title: "Inventory",
    description: "Rewards catalog",
    href: "/inventory",
    icon: Gift,
  },
  {
    title: "Transaction Module",
    description: "QR scan & manual entry",
    href: "/transaction-module",
    icon: QrCode,
  },
  {
    title: "Leaderboard",
    description: "Individual, barangay & school rankings",
    href: "/leaderboard",
    icon: Trophy,
  },
  {
    title: "Analytics & Reports",
    description: "Material recovery & efficiency",
    href: "/analytics-report",
    icon: BarChart3,
  },
  {
    title: "Announcements",
    description: "Compose & publish updates",
    href: "/announcements",
    icon: Megaphone,
  },
];

export const DashboardPage: React.FC = () => {
  const [users, setUsers] = useState<UserEntry[]>([]);
  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>([]);
  const [kiosks, setKiosks] = useState<{ id: string }[]>([]);
  const [pointsDistributed, setPointsDistributed] = useState(0);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.getUsers(),
      api.getAuditLog(),
      api.getKiosks(),
      api.getPointsDistributed(),
    ])
      .then(([usersRes, auditRes, kiosksRes, pointsRes]) => {
        setUsers(usersRes.users);
        setAuditEntries(auditRes.entries);
        setKiosks(kiosksRes);
        setPointsDistributed(pointsRes.totalPointsDistributed);
      })
      .catch((err) =>
        setSummaryError(err instanceof Error ? err.message : "Failed to load dashboard summaries")
      )
      .finally(() => setSummaryLoading(false));
  }, []);

  const userSummary = {
    totalUsers: users.length,
    activeUsers: users.filter((u) => u.status === "active").length,
    bannedUsers: users.filter((u) => u.status === "banned").length,
    adminCount: users.filter((u) => u.role === "admin").length,
    moderatorCount: users.filter((u) => u.role === "moderator").length,
  };

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader />

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <div className="space-y-1">
          <h2 className="ui-label text-2xl font-bold tracking-tight">
            Dashboard Overview
          </h2>

          <p className="ui-label text-muted-foreground">
            Welcome to the EcoChain Governance Portal.
          </p>
        </div>

        <StatsOverview
          data={{
            totalUsers: users.length.toLocaleString(),
            activeKiosks: `${kiosks.length}`,
            pointsDistributed: pointsDistributed.toLocaleString(),
          }}
        />

        <div className="grid gap-6 lg:grid-cols-3">
          <CollectionTrendsChart data={collectionTrendsData} />
          <WasteCompositionChart data={wasteCompositionData} />
        </div>

        <LiveActivityFeed entries={activityData} />

        {summaryError && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {summaryError}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2">
          {summaryLoading ? (
            <>
              <p className="text-sm text-muted-foreground ui-label">Loading user summary...</p>
              <p className="text-sm text-muted-foreground ui-label">Loading recent activity...</p>
            </>
          ) : (
            <>
              <UserManagementSummary {...userSummary} />
              <AuditLogSummary entries={auditEntries} />
            </>
          )}
        </div>

        <div className="space-y-3">
          <h3 className="ui-label text-lg font-semibold">Other Modules</h3>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {otherModules.map((mod) => (
              <ModulePlaceholderCard key={mod.href} {...mod} />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};