import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AccessSettings } from "@/types/system-settings";

interface AccessControlProps {
  initial: AccessSettings;
  onSave: (values: AccessSettings) => Promise<void> | void;
}

export function AccessControl({ initial, onSave }: AccessControlProps) {
  const [values, setValues] = useState(initial);
  const [ipInput, setIpInput] = useState(initial.adminIpWhitelist.join(", "));
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    setValues(initial);
    setIpInput(initial.adminIpWhitelist.join(", "));
  }, [initial]);

  async function handleSave() {
    setStatus("saving");
    const parsedIps = ipInput
      .split(",")
      .map((ip) => ip.trim())
      .filter(Boolean);
    const payload = { ...values, adminIpWhitelist: parsedIps };
    try {
      await onSave(payload);
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="rounded-xl border bg-card p-6 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-foreground">Users & access</h2>
        <p className="text-sm text-muted-foreground">Registration rules and admin access control.</p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">Allow public registration</p>
          <p className="text-sm text-muted-foreground">Anyone can sign up without an invite.</p>
        </div>
        <Switch
          checked={values.allowPublicRegistration}
          onCheckedChange={(checked) => setValues((v) => ({ ...v, allowPublicRegistration: checked }))}
        />
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">Require email verification</p>
          <p className="text-sm text-muted-foreground">New accounts must verify their email before access.</p>
        </div>
        <Switch
          checked={values.requireEmailVerification}
          onCheckedChange={(checked) => setValues((v) => ({ ...v, requireEmailVerification: checked }))}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Default role for new signups</label>
        <Select
          value={values.defaultUserRole}
onValueChange={(value) => {
  if (value) setValues((v) => ({ ...v, defaultUserRole: value }));
}}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="user">User</SelectItem>
            <SelectItem value="moderator">Moderator</SelectItem>
            <SelectItem value="admin">Admin</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Session idle timeout (minutes)</label>
        <Input
          type="number"
          value={values.sessionIdleTimeoutMinutes}
          onChange={(e) =>
            setValues((v) => ({ ...v, sessionIdleTimeoutMinutes: Number(e.target.value) }))
          }
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Admin IP whitelist</label>
        <p className="text-xs text-muted-foreground">Comma-separated IPs. Leave empty to allow any IP.</p>
        <Input
          value={ipInput}
          onChange={(e) => setIpInput(e.target.value)}
          placeholder="203.0.113.5, 198.51.100.2"
        />
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button onClick={handleSave} disabled={status === "saving"}>
          {status === "saving" ? "Saving..." : "Save changes"}
        </Button>
        {status === "saved" && <span className="text-sm text-emerald-600">Saved</span>}
        {status === "error" && <span className="text-sm text-destructive">Failed to save</span>}
      </div>
    </section>
  );
}