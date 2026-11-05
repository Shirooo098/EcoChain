import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SettingsSection } from "@/components/system-settings/settings-section";

import type { NotificationPreferences as NotificationPreferencesType } from "@/types/system-settings";

interface NotificationPreferencesProps {
  initial: NotificationPreferencesType;
  onSave: (prefs: NotificationPreferencesType) => void;
}

const ROWS: {
  key: keyof NotificationPreferencesType;
  label: string;
  description: string;
}[] = [
  {
    key: "emailAlerts",
    label: "Email alerts",
    description: "Get emailed on critical system events.",
  },
  {
    key: "pushNotifications",
    label: "Push notifications",
    description: "Browser push for real-time updates.",
  },
  {
    key: "lowInventoryAlerts",
    label: "Low inventory alerts",
    description: "Notify when a reward's stock runs low.",
  },
  {
    key: "weeklyDigest",
    label: "Weekly digest",
    description: "A weekly summary email of platform activity.",
  },
];

export function NotificationPreferences({ initial, onSave }: NotificationPreferencesProps) {
  const [prefs, setPrefs] = useState(initial);

  function handleSave() {
    onSave(prefs);
    toast.success("Notification preferences saved (demo: not sent to the server).");
  }


  return (
    <SettingsSection
      title="Notifications"
      description="Choose which system events notify you. Demo: changes are not saved to the server."
      footer={<Button onClick={handleSave}>Save changes</Button>}
    >
      {ROWS.map((row) => (
        <div key={row.key} className="flex items-center justify-between gap-4">
          <div>
            <Label htmlFor={row.key} className="text-sm font-medium text-foreground">
              {row.label}
            </Label>
            <p className="text-xs text-muted-foreground">{row.description}</p>
          </div>
          <Switch
            id={row.key}
            checked={prefs[row.key]}
            onCheckedChange={(checked) => setPrefs((p) => ({ ...p, [row.key]: checked }))}
          />
        </div>
      ))}
    </SettingsSection>
  );
}
