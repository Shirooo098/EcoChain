import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { KioskSettings } from "@/types/system-settings";

interface KioskOperationsProps {
  initial: KioskSettings;
  onSave: (values: KioskSettings) => Promise<void> | void;
}

export function KioskOperations({ initial, onSave }: KioskOperationsProps) {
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
        <h2 className="text-base font-semibold text-foreground">Kiosk operations</h2>
        <p className="text-sm text-muted-foreground">
          Default behavior applied across all kiosks unless a kiosk overrides it individually.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Default open time</label>
          <Input
            type="time"
            value={values.kioskDefaultOpenTime}
            onChange={(e) => setValues((v) => ({ ...v, kioskDefaultOpenTime: e.target.value }))}
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Default close time</label>
          <Input
            type="time"
            value={values.kioskDefaultCloseTime}
            onChange={(e) => setValues((v) => ({ ...v, kioskDefaultCloseTime: e.target.value }))}
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Offline alert threshold (minutes)</label>
        <p className="text-xs text-muted-foreground">
          Flag a kiosk as offline in Kiosk Monitoring if it hasn't checked in within this window.
        </p>
        <Input
          type="number"
          min={1}
          className="w-32"
          value={values.kioskOfflineThresholdMinutes}
          onChange={(e) =>
            setValues((v) => ({ ...v, kioskOfflineThresholdMinutes: Number(e.target.value) }))
          }
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-foreground">Default announcement slide duration (seconds)</label>
        <p className="text-xs text-muted-foreground">
          How long each announcement displays on kiosk screens before rotating to the next one.
        </p>
        <Input
          type="number"
          min={1}
          className="w-32"
          value={values.defaultAnnouncementSlideDurationSeconds}
          onChange={(e) =>
            setValues((v) => ({ ...v, defaultAnnouncementSlideDurationSeconds: Number(e.target.value) }))
          }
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