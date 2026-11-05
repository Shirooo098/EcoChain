import { useState } from "react";

import { ComposeAnnouncementCard } from "@/components/announcements/compose-announcement-card";
import { AnnouncementHistory } from "@/components/announcements/announcement-history";
import { PageShell } from "@/components/layout/page-shell";

export default function AnnouncementsPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <PageShell
      title="Announcements"
      description="Send announcements to all residents or a single barangay, and review what has been sent."
    >
      <div className="grid items-start gap-6 lg:grid-cols-2">
        {/* Compose (left) */}
        <div className="[&>*]:w-full [&>*]:max-w-none">
          <ComposeAnnouncementCard
            onSent={() => setRefreshKey((k) => k + 1)}
          />
        </div>

        {/* History (right) */}
        <AnnouncementHistory refreshKey={refreshKey} />
      </div>
    </PageShell>
  );
}