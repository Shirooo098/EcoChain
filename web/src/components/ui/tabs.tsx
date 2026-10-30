import { useState } from "react";
import { Bell } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ComposeAnnouncementCard } from "@/components/announcements/compose-announcement-card";
import { AnnouncementHistory } from "@/components/announcements/announcement-history";

export default function AnnouncementsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
        <h1 className="whitespace-nowrap text-lg font-semibold text-foreground">
          Announcements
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

      <main className="px-6 py-8">
        <div className="mx-auto grid w-full max-w-6xl items-start gap-6 lg:grid-cols-2">
          {/* Compose (left) */}
          <div className="[&>*]:w-full [&>*]:max-w-none">
            <ComposeAnnouncementCard
              onSent={() => setRefreshKey((k) => k + 1)}
            />
          </div>

          {/* History (right) */}
          <AnnouncementHistory refreshKey={refreshKey} />
        </div>
      </main>
    </div>
  );
}