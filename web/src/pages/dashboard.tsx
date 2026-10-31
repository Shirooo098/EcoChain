import React, { useEffect, useState } from "react";

import { StatsOverview } from "@/components/dashboard/stats-overview";
import { CollectionTrendsChart } from "@/components/dashboard/collection-trends-chart";
import { WasteCompositionChart } from "@/components/dashboard/waste-composition-chart";
import { LiveActivityFeed } from "@/components/dashboard/live-activity-feed";
import { UserManagementSummary } from "@/components/dashboard/user-management-summary";
import { AuditLogSummary } from "@/components/dashboard/audit-log-summary";
import { ModulePlaceholderCard } from "@/components/dashboard/module-placeholder-card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { WASTE_COLORS } from "@/lib/waste-colors";
import type { AuditLogEntry } from "@/types/audit";
import {
  MapPin,
  Gift,
  QrCode,
  Trophy,
  BarChart3,
  Megaphone,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { ListSkeleton } from "@/components/loading/skeletons";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

// TODO: replace mock data with live API data once endpoints are available
const statsData = {
  totalUsers: "12,458",
  activeKiosks: "24/27",
  todaysDeposits: "842",
  totalCollected: "45.8t",
  rewardsDistributed: "1.25M pts",
};

const collectionTrendsData = [
  { month: "Jan", paperCardboard: 600, plastic: 300 },
  { month: "Feb", paperCardboard: 620, plastic: 250 },
  { month: "Mar", paperCardboard: 1100, plastic: 400 },
  { month: "Apr", paperCardboard: 650, plastic: 300 },
  { month: "May", paperCardboard: 600, plastic: 260 },
  { month: "Jun", paperCardboard: 620, plastic: 350 },
];

const wasteCompositionData = [
  { name: "Plastic", value: 40, color: WASTE_COLORS.plastic },
  { name: "Paper/Cardboard", value: 30, color: WASTE_COLORS.paper },
  { name: "Glass", value: 20, color: WASTE_COLORS.glass },
  { name: "Metal", value: 10, color: WASTE_COLORS.metal },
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
    title: "Transactions",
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
    title: "Analytics and Reports",
    description: "Material recovery & efficiency",
    href: "/analytics-reports",
    icon: BarChart3,
  },
  {
    title: "Announcements",
    description: "Compose & publish updates",
    href: "/announcements",
    icon: Megaphone,
  },
];

const SummaryError: React.FC<{ message: string }> = ({ message }) => (
  <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
    {message}
  </div>
);

function errorText(result: PromiseRejectedResult, fallback: string) {
  // api errors already carry recovery copy; only the fallback needs it
  return result.reason instanceof Error ? result.reason.message : `${fallback} Refresh the page to try again.`;
}

function SummaryCardSkeleton({ title }: { title: string }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="ui-label text-base font-semibold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <ListSkeleton label={`Loading ${title.toLowerCase()}`} rows={4} />
      </CardContent>
    </Card>
  );
}

export const DashboardPage: React.FC = () => {
  const [userSummary, setUserSummary] = useState({ totalUsers: 0, activeUsers: 0, bannedUsers: 0, adminCount: 0, moderatorCount: 0 });
  const [auditEntries, setAuditEntries] = useState<AuditLogEntry[]>([]);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);

  useEffect(() => {
    // Each count is the paged list's total under one filter, so no rows are downloaded.
    const countUsers = (filter: Pick<Parameters<typeof api.getUsers>[0], "role" | "status"> = {}) =>
      api.getUsers({ limit: 1, offset: 0, ...filter }).then((res) => res.total);

    const userCounts = Promise.all([
      countUsers(),
      countUsers({ status: ["active"] }),
      countUsers({ status: ["banned"] }),
      countUsers({ role: ["admin"] }),
      countUsers({ role: ["moderator"] }),
    ]);

    // settle separately so one failed request doesn't blank both summaries
    Promise.allSettled([userCounts, api.getAuditLog()])
      .then(([usersRes, auditRes]) => {
        if (usersRes.status === "fulfilled") {
          const [totalUsers, activeUsers, bannedUsers, adminCount, moderatorCount] = usersRes.value;
          setUserSummary({ totalUsers, activeUsers, bannedUsers, adminCount, moderatorCount });
        }
        else setUsersError(errorText(usersRes, "Couldn't load the user summary."));

        if (auditRes.status === "fulfilled") setAuditEntries(auditRes.value.entries);
        else setAuditError(errorText(auditRes, "Couldn't load recent activity."));
      })
      .finally(() => setSummaryLoading(false));
  }, []);


  return (
    <PageShell
      title="Dashboard Overview"
      badge={<Badge variant="outline">Demo data</Badge>}
      description="Welcome to the EcoLekta Governance Portal. Stats, charts, and the activity feed show sample figures until kiosk data is connected; the user and audit summaries are live."
    >

      <StatsOverview data={statsData} />

      <div className="grid gap-6 lg:grid-cols-3">
        <CollectionTrendsChart data={collectionTrendsData} />
        <WasteCompositionChart data={wasteCompositionData} />
      </div>

      <LiveActivityFeed entries={activityData} />

      <div className="grid gap-6 md:grid-cols-2">
        {summaryLoading ? (
          <>
            <SummaryCardSkeleton title="User Management" />
            <SummaryCardSkeleton title="Recent Activity" />
          </>
        ) : (
          <>
            {usersError ? <SummaryError message={usersError} /> : <UserManagementSummary {...userSummary} />}
            {auditError ? <SummaryError message={auditError} /> : <AuditLogSummary entries={auditEntries} />}
          </>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="ui-label text-lg font-semibold">Other Modules</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {otherModules.map((mod) => (
            <ModulePlaceholderCard key={mod.href} {...mod} />
          ))}
        </div>
      </div>
    </PageShell>
  );
};
