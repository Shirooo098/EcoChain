import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SettingsSection } from "@/components/system-settings/settings-section";

import type { GeneralSettings } from "@/types/system-settings";

interface GeneralSettingsFormProps {
  initial: GeneralSettings;
  onSave: (settings: GeneralSettings) => void;
}

export function GeneralSettingsForm({ initial, onSave }: GeneralSettingsFormProps) {
  const [settings, setSettings] = useState(initial);

  function handleSave() {
    onSave(settings);
    toast.success("General settings saved (demo: not sent to the server).");
  }


  return (
    <SettingsSection
      title="General"
      description="Organization identity and points-to-currency conversion. Demo: changes are not saved to the server."
      footer={<Button onClick={handleSave}>Save changes</Button>}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="org-name">Organization name</Label>
          <Input
            id="org-name"
            value={settings.organizationName}
            onChange={(e) => setSettings((s) => ({ ...s, organizationName: e.target.value }))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="contact-email">Contact email</Label>
          <Input
            id="contact-email"
            type="email"
            value={settings.contactEmail}
            onChange={(e) => setSettings((s) => ({ ...s, contactEmail: e.target.value }))}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="points-rate">Points-to-peso rate</Label>
          <Input
            id="points-rate"
            type="number"
            min={1}
            value={settings.pointsToPesoRate}
            onChange={(e) =>
              setSettings((s) => ({ ...s, pointsToPesoRate: Number(e.target.value) }))
            }
          />
          <p className="text-xs text-muted-foreground">
            e.g. {settings.pointsToPesoRate} points = ₱1
          </p>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="timezone">Timezone</Label>
          <Input
            id="timezone"
            value={settings.timezone}
            onChange={(e) => setSettings((s) => ({ ...s, timezone: e.target.value }))}
          />
        </div>
      </div>
    </SettingsSection>
  );
}
