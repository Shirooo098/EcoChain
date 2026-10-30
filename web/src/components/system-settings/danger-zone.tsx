import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { SettingsSection } from "@/components/system-settings/settings-section";

export function DangerZone() {
  const [resetting, setResetting] = useState(false);

  function handleResetDemoData() {
    setResetting(true);
    // Demo only: wire to a real "reset demo data" endpoint once one exists.
    setTimeout(() => {
      setResetting(false);
      toast.success("Demo reset simulated. No server data was changed.");
    }, 800);
  }

  return (
    <SettingsSection title="Danger Zone" description="Irreversible actions — use with caution.">
      <div className="flex items-center justify-between gap-4 rounded-lg border border-destructive/30 bg-destructive/5 p-4">
        <div>
          <p className="text-sm font-medium text-foreground">Reset demo data</p>
          <p className="text-xs text-muted-foreground">
            Restores rewards, announcements, and leaderboard entries to their seed state. Demo only: this is
            simulated and does not change server data yet.
          </p>
        </div>
        <Button variant="destructive" onClick={handleResetDemoData} disabled={resetting}>
          {resetting ? "Resetting..." : "Reset demo data"}
        </Button>
      </div>
    </SettingsSection>
  );
}
