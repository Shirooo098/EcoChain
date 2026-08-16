import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import type { NotificationPreferences } from "@/types/system-settings";

interface NotificationPreferencesProps {
  initial: NotificationPreferences;
  onSave: (values: NotificationPreferences) => Promise<void> | void;
}

const TOGGLES: { key: keyof NotificationPreferences; label: string; description: string }[] = [
  { key: "emailAlerts", label: "Email alerts", description: "Get emailed for important system events." },
  { key: "pushNotifications", label: "Push notifications", description: "Receive push alerts on mobile devices." },
  { key: "lowInventoryAlerts", label: "Low inventory alerts", description: "Notify when reward stock runs low." },
  { key: "weeklyDigest", label: "Weekly digest", description: "A weekly summary email of platform activity." },
];

export function NotificationPreferencesSection({ initial, onSave }: NotificationPreferencesProps) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => {
    setValues(initial);
  }, [initial]);

  function toggle(key: keyof NotificationPreferences) {
    setValues((prev) => ({ ...prev, [key]: !prev[key] }));
  }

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
        <h2 className="text-base font-semibold text-foreground">Notifications</h2>
        <p className="text-sm text-muted-foreground">Choose what you get notified about.</p>
      </div>

      <div className="space-y-4">
        {TOGGLES.map(({ key, label, description }) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-foreground">{label}</p>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
            <Switch checked={values[key]} onCheckedChange={() => toggle(key)} />
          </div>
        ))}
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