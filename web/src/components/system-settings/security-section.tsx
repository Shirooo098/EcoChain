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
      // revokeSessions would also end this session; revokeOtherSessions keeps it
      await authClient.revokeOtherSessions();
      toast.success("Signed out of all other devices.");
    } catch (error) {
      console.error("Failed to revoke sessions", error);
      toast.error("Couldn't sign out other devices. Try again.");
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
          <p className="text-sm font-medium text-foreground">Sign out of other devices</p>
          <p className="text-xs text-muted-foreground">
            Immediately revokes every active session except this one.
          </p>
        </div>
        <Button variant="outline" onClick={handleRevokeAllSessions} disabled={revoking}>
          {revoking ? "Signing out..." : "Sign out other devices"}
        </Button>
      </div>
    </SettingsSection>
  );
}
