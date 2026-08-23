import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { MobileSettings } from "@/types/system-settings";

interface MobileAppSettingsProps {
  initial: MobileSettings;
  onSave: (values: MobileSettings) => Promise<void> | void;
}

export function MobileAppSettings({ initial, onSave }: MobileAppSettingsProps) {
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
        <h2 className="text-base font-semibold text-foreground">Mobile app</h2>
        <p className="text-sm text-muted-foreground">Controls that affect the mobile app experience directly.</p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Minimum required app version</label>
        <p className="text-xs text-muted-foreground">
          Users on an older version will be prompted to update before continuing. Leave blank to disable.
        </p>
        <Input
          value={values.minMobileAppVersion}
          onChange={(e) => setValues((v) => ({ ...v, minMobileAppVersion: e.target.value }))}
          placeholder="e.g. 1.4.0"
          className="w-40"
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Low inventory threshold</label>
        <p className="text-xs text-muted-foreground">
          Rewards with stock at or below this number are flagged as low inventory.
        </p>
        <Input
          type="number"
          min={0}
          className="w-32"
          value={values.lowInventoryThreshold}
          onChange={(e) => setValues((v) => ({ ...v, lowInventoryThreshold: Number(e.target.value) }))}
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