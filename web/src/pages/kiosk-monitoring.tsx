import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { KioskCredentialsDialog } from "@/components/kiosk-monitoring/kiosk-credentials-dialog";
import { KioskFormDialog } from "@/components/kiosk-monitoring/kiosk-form-dialog";
import { KioskTable } from "@/components/kiosk-monitoring/kiosk-table";
import { PageShell } from "@/components/layout/page-shell";
import { ListSkeleton } from "@/components/loading/skeletons";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/auth-context";
import { api } from "@/lib/api";
import type { Kiosk, KioskInput } from "@/types/kiosk";

export const KioskMonitoringPage: React.FC = () => {
  const { user } = useAuthContext();
  const isAdmin = user?.role === "admin";
  const queryClient = useQueryClient();

  const kiosksQuery = useQuery({
    queryKey: ["admin-kiosks"],
    queryFn: async () => (await api.getKiosks()).kiosks,
  });

  const [formTarget, setFormTarget] = useState<Kiosk | "new" | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Kiosk | null>(null);
  // Held only in component state: it must never reach the query cache.
  const [credentials, setCredentials] = useState<{ kioskId: string; apiKey: string } | null>(null);

  const reloadKiosks = () => queryClient.invalidateQueries({ queryKey: ["admin-kiosks"] });

  const handleSave = async (input: KioskInput) => {
    if (formTarget === "new") {
      const { kiosk, apiKey } = await api.createKiosk(input);
      setCredentials({ kioskId: kiosk.id, apiKey });
      toast.success(`${kiosk.name} was added.`);
    } else if (formTarget) {
      const { kiosk } = await api.updateKiosk(formTarget.id, input);
      toast.success(`${kiosk.name} was updated.`);
    }

    setFormTarget(null);
    void reloadKiosks();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    const target = deleteTarget;

    // Closing first means a double click can't send a second request.
    setDeleteTarget(null);

    try {
      await api.retireKiosk(target.id);
      toast.success(`${target.name} was deleted.`);
    } catch (err) {
      console.error("Failed to retire kiosk:", err);
      toast.error(err instanceof Error ? err.message : "Couldn't delete this kiosk. Try again.");
    } finally {
      void reloadKiosks();
    }
  };

  const [quarantine, setQuarantine] = useState<
    Array<{ id: string; kioskId: string; status: string; createdAt: string }>
  >([]);

  const [quarantineError, setQuarantineError] = useState<string | null>(null);
  const [quarantineLoading, setQuarantineLoading] = useState(true);

  useEffect(() => {
    void api
      .getKioskQuarantine()
      .then((result) => setQuarantine(result.reservations))
      .catch((err) => {
        console.error("Failed to load quarantined submissions:", err);
        setQuarantineError(
          err instanceof Error ? err.message : "Couldn't load quarantined submissions. Refresh the page to try again."
        );
      })
      .finally(() => setQuarantineLoading(false));
  }, []);

  return (
    <PageShell
      title="Kiosk Monitoring"
      description="Manage deployed kiosks and review quarantined submissions."
    >
      {isAdmin && (
        <div className="flex justify-end">
          <Button onClick={() => setFormTarget("new")}>
            <Plus className="h-4 w-4" />
            Add kiosk
          </Button>
        </div>
      )}

      {kiosksQuery.isLoading ? (
        <ListSkeleton label="Loading kiosks" rows={3} />
      ) : kiosksQuery.isError ? (
        <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {kiosksQuery.error instanceof Error
            ? kiosksQuery.error.message
            : "Couldn't load kiosks. Refresh the page to try again."}
        </p>
      ) : (
        <KioskTable
          kiosks={kiosksQuery.data ?? []}
          actions={isAdmin ? { onEdit: setFormTarget, onDelete: setDeleteTarget } : undefined}
        />
      )}

      <section className="rounded-xl border border-border bg-card p-5">
        <h2 className="font-semibold">Quarantined submissions</h2>
        {quarantineLoading ? (
          <div className="mt-4">
            <ListSkeleton label="Loading quarantined submissions" rows={3} />
          </div>
        ) : quarantineError ? (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {quarantineError}
          </p>
        ) : quarantine.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">
            No quarantined reservations.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {quarantine.map((item) => (
              <li key={item.id} className="flex justify-between text-sm">
                <span>
                  {item.kioskId} · {item.id.slice(-6)}
                </span>
                <span>
                  {item.status} · {new Date(item.createdAt).toLocaleString()}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {formTarget && (
        <KioskFormDialog
          kiosk={formTarget === "new" ? null : formTarget}
          onClose={() => setFormTarget(null)}
          onSubmit={handleSave}
        />
      )}

      {credentials && <KioskCredentialsDialog {...credentials} onClose={() => setCredentials(null)} />}

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This kiosk will disappear from this list and the mobile app, and it can't start new sessions. It will
              still finish any submissions already in progress, and its recycling history is kept. This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete kiosk
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </PageShell>
  );
};
