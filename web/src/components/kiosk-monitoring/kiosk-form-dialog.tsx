import React, { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Kiosk, KioskInput } from "@/types/kiosk"

export interface KioskFormDialogProps {
  /** The kiosk being edited, or null when adding a new one. */
  kiosk: Kiosk | null
  onClose: () => void
  onSubmit: (input: KioskInput) => Promise<void>
}

export const KioskFormDialog: React.FC<KioskFormDialogProps> = ({ kiosk, onClose, onSubmit }) => {
  const [form, setForm] = useState<KioskInput>({
    name: kiosk?.name ?? "",
    address: kiosk?.address ?? "",
    openTime: kiosk?.openTime ?? "08:00",
    closeTime: kiosk?.closeTime ?? "17:00",
  })

  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const update = (patch: Partial<KioskInput>) => setForm((current) => ({ ...current, ...patch }))

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (form.closeTime <= form.openTime) {
      setError("Closing time must be after opening time.")

      return
    }

    setSubmitting(true)
    setError(null)

    try {
      await onSubmit(form)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save this kiosk. Try again.")
      setSubmitting(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && !submitting && onClose()}>
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{kiosk ? "Edit kiosk" : "Add kiosk"}</DialogTitle>
            <DialogDescription>
              Members see these details when they look for a kiosk in the mobile app.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="kiosk-name">Name</Label>
            <Input
              id="kiosk-name"
              required
              maxLength={120}
              value={form.name}
              onChange={(e) => update({ name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kiosk-address">Address</Label>
            <Input
              id="kiosk-address"
              required
              maxLength={300}
              value={form.address}
              onChange={(e) => update({ address: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="kiosk-open-time">Opens</Label>
              <Input
                id="kiosk-open-time"
                type="time"
                required
                value={form.openTime}
                onChange={(e) => update({ openTime: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="kiosk-close-time">Closes</Label>
              <Input
                id="kiosk-close-time"
                type="time"
                required
                value={form.closeTime}
                onChange={(e) => update({ closeTime: e.target.value })}
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : kiosk ? "Save changes" : "Add kiosk"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
