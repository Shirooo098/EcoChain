import { useState } from "react";
import { Button } from "@/components/ui/button";
import { revokeAllOtherSessions } from "@/lib/system-settings-api";
import type { SecuritySessionInfo } from "@/types/system-settings";

interface SecuritySectionProps {
  role: SecuritySessionInfo["role"];
}

export function SecuritySection({ role }: SecuritySectionProps) {
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  async function handleRevokeAll() {
    setStatus("loading");
    try {
      await revokeAllOtherSessions();
      setStatus("done");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="rounded-xl border bg-card p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-foreground">Security &amp; sessions</h2>
        <p className="text-sm text-muted-foreground">
          Your current access level and active-session controls.
        </p>
      </div>

      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <p className="text-sm font-medium text-foreground">Role</p>
          <p className="text-sm text-muted-foreground capitalize">{role}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4">
        <div>
          <p className="text-sm font-medium text-foreground">Revoke other sessions</p>
          <p className="text-sm text-muted-foreground">
            Sign out of all other active sessions on this account.
          </p>
        </div>
        <Button variant="destructive" onClick={handleRevokeAll} disabled={status === "loading"}>
          {status === "loading" ? "Revoking..." : "Revoke all"}
        </Button>
      </div>

      {status === "done" && <p className="text-sm text-emerald-600 mt-3">All other sessions revoked.</p>}
      {status === "error" && <p className="text-sm text-destructive mt-3">Failed to revoke sessions.</p>}
    </section>
  );
}