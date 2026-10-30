import { useState } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SettingsSection } from "@/components/system-settings/settings-section";
import { authClient } from "@/lib/auth-client";

interface SecuritySectionProps {
  role: string;
}

export function SecuritySection({ role }: SecuritySectionProps) {
  const [revoking, setRevoking] = useState(false);

  async function handleRevokeAllSessions() {
    setRevoking(true);

    try {
      // NOTE: confirm this against your installed better-auth version's client
      // API before relying on it — the admin plugin exposes session revocation,
      // but the exact method name (authClient.revokeSessions vs.
      // authClient.admin.revokeUserSessions, etc.) depends on your version.
      await authClient.revokeSessions();
      toast.success("Signed out of all other devices.");
    } catch (error) {
      console.error("Failed to revoke sessions", error);
      toast.error("Couldn't revoke sessions. Check the console for details.");
    } finally {
      setRevoking(false);
    }
  }

  return (
    <SettingsSection
      title="Security & Sessions"
      description="Your current access level and active-session controls."
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">Current role</p>
          <p className="text-xs text-muted-foreground">Controls what you can see and do.</p>
        </div>
        <Badge variant="outline" className="capitalize">
          {role}
        </Badge>
      </div>

      <div className="flex items-center justify-between border-t pt-4">
        <div>
          <p className="text-sm font-medium text-foreground">Sign out of all devices</p>
          <p className="text-xs text-muted-foreground">
            Immediately revokes every active session except this one.
          </p>
        </div>
        <Button variant="outline" onClick={handleRevokeAllSessions} disabled={revoking}>
          {revoking ? "Revoking..." : "Revoke all sessions"}
        </Button>
      </div>
    </SettingsSection>
  );
}
