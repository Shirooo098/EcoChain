import { useEffect, useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MaintenanceSettings } from "@/types/system-settings";

interface MaintenanceModeProps {
  initial: MaintenanceSettings;
  onSave: (values: MaintenanceSettings) => Promise<void> | void;
}

export function MaintenanceMode({ initial, onSave }: MaintenanceModeProps) {
  const [values, setValues] = useState(initial);
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");

  useEffect(() => setValues(initial), [initial]);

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
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-foreground">Maintenance mode</h2>
          <p className="text-sm text-muted-foreground">
            Takes the site offline for non-admin users with a custom notice.
          </p>
        </div>
        <Switch
          checked={values.maintenanceMode}
          onCheckedChange={(checked) => setValues((v) => ({ ...v, maintenanceMode: checked }))}
        />
      </div>

      {values.maintenanceMode && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Notice message</label>
          <Input
            value={values.maintenanceMessage}
            onChange={(e) => setValues((v) => ({ ...v, maintenanceMessage: e.target.value }))}
          />
        </div>
      )}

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