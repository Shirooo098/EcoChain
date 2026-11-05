import React, { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import type { UserEntry } from "@/types/user"

export interface BanUserDialogProps {
  user: UserEntry | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: (userId: string, banReason: string, banExpiresIn?: number) => void
}

const durationOptions = [
  { label: "24 hours", seconds: 60 * 60 * 24 },
  { label: "7 days", seconds: 60 * 60 * 24 * 7 },
  { label: "30 days", seconds: 60 * 60 * 24 * 30 },
  { label: "Permanent", seconds: undefined },
]

// the least destructive option, so a quick Enter never bans permanently
const DEFAULT_DURATION = "24 hours"

export const BanUserDialog: React.FC<BanUserDialogProps> = ({
  user,
  open,
  onOpenChange,
  onConfirm,
}) => {
  const [reason, setReason] = useState("")
  const [duration, setDuration] = useState(DEFAULT_DURATION)
  const [error, setError] = useState<string | null>(null)

  if (!user) return null

  const handleConfirm = () => {
    const selected = durationOptions.find((d) => d.label === duration)
    const trimmedReason = reason.trim()

    if (trimmedReason.length < 3 || trimmedReason.length > 500) {
      setError("Reason must be between 3 and 500 characters.")

      return
    }

    if (!selected) {
      setError("Choose a valid ban duration.")

      return
    }

    onConfirm(user.id, trimmedReason, selected.seconds)
    onOpenChange(false)
    setReason("")
    setDuration(DEFAULT_DURATION)
    setError(null)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ban {user.name}?</DialogTitle>
          <DialogDescription>
            This immediately revokes their active sessions across web and mobile.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <label htmlFor="ban-reason" className="text-xs font-medium text-muted-foreground ui-label">
              Reason
            </label>
            <Input
              id="ban-reason"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "ban-error" : undefined}
              placeholder="e.g. Repeated policy violations"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          {error && <p id="ban-error" role="alert" className="text-sm text-destructive">{error}</p>}

          <div>
            <label htmlFor="ban-duration" className="text-xs font-medium text-muted-foreground ui-label">
              Duration
            </label>
            <Select
              value={duration}
              onValueChange={(value) => setDuration(value ?? DEFAULT_DURATION)}
            >
              <SelectTrigger id="ban-duration">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {durationOptions.map((d) => (
                  <SelectItem key={d.label} value={d.label}>
                    {d.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleConfirm}>
            Ban User
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
