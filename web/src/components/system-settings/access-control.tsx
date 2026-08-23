import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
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
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    setValues(initial);
  }, [initial]);

  async function handleSave() {
    setStatus("saving");
    try {
      await onSave(values);
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 3000);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className="rounded-xl border bg-card p-6 space-y-5">
      <div>
        <h2 className="text-base font-semibold text-foreground">Registration</h2>
        <p className="text-sm text-muted-foreground">Controls how new mobile app users sign up.</p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-foreground">Allow public registration</p>
          <p className="text-sm text-muted-foreground">Anyone can sign up from the mobile app without an invite.</p>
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
            if (value) setValues((v) => ({ ...v, defaultUserRole: value as AccessSettings["defaultUserRole"] }));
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