import { useState } from "react";
import { Bell } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { ComposeAnnouncementCard } from "@/components/announcements/compose-announcement-card";
import { AnnouncementHistory } from "@/components/announcements/announcement-history";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

      <main className="px-6 py-10">
        <Tabs defaultValue="compose" className="mx-auto flex w-full max-w-2xl flex-col gap-6">
          <TabsList className="mx-auto grid w-full max-w-sm grid-cols-2 rounded-lg bg-muted p-1">
            <TabsTrigger
              value="compose"
              className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              Compose
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="rounded-md data-[state=active]:bg-background data-[state=active]:shadow-sm"
            >
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compose" className="mt-0">
            <ComposeAnnouncementCard onSent={() => setRefreshKey((k) => k + 1)} />
          </TabsContent>

          <TabsContent value="history" className="mt-0">
            <AnnouncementHistory refreshKey={refreshKey} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}