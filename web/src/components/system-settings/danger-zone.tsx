import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { resetDemoData } from "@/lib/system-settings-api";
import { toast } from "sonner";

export function DangerZone() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleReset() {
    setLoading(true);
    try {
      await resetDemoData();
      toast.success("Demo data reset.");
      setOpen(false);
    } catch {
      toast.error("Failed to reset demo data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="rounded-xl border border-destructive/40 bg-card p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-destructive">Danger zone</h2>
        <p className="text-sm text-muted-foreground">Irreversible actions. Proceed with caution.</p>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-foreground">Reset demo data</p>
          <p className="text-sm text-muted-foreground">
            Clears and reseeds rewards, announcements, and leaderboard data.
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger>
            <Button variant="destructive">Reset demo data</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Reset demo data?</DialogTitle>
              <DialogDescription>
                This clears current rewards, announcements, and leaderboard entries and reseeds
                them from scratch. This cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={handleReset} disabled={loading}>
                {loading ? "Resetting..." : "Reset"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </section>
  );
}