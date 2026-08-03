import { Bell, Search } from "lucide-react";

import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Input } from "@/components/ui/input";
import { ComposeAnnouncementCard } from "@/components/announcements/compose-announcement-card";

import type { AnnouncementDraft } from "@/types/announcement";

export function AnnouncementsPage() {
  function handleSend(draft: AnnouncementDraft) {
    // Wire to a real "send announcement" endpoint once it exists.
    console.log("Send announcement", draft);
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
        <h1 className="whitespace-nowrap text-lg font-semibold text-foreground">
          Announcements
        </h1>

        <div className="relative w-full max-w-md">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search announcements..."
            className="pl-9"
          />
        </div>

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
        <ComposeAnnouncementCard onSend={handleSend} />
      </main>
    </div>
  );
}