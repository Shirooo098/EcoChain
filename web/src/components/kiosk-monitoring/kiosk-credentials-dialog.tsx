import React from "react"
import { toast } from "sonner"
import { Copy } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export interface KioskCredentialsDialogProps {
  kioskId: string
  apiKey: string
  onClose: () => void
}

const CredentialRow: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      toast.success(`${label} copied.`)
    } catch (err) {
      console.error(`Failed to copy ${label}:`, err instanceof Error ? err.name : "unknown error")
      toast.error("Couldn't copy automatically. Select the text and copy it instead.")
    }
  }

  return (
    <div className="space-y-1">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex items-center gap-2">
        <code className="min-w-0 flex-1 break-all rounded-md border border-border bg-muted p-2 text-xs">{value}</code>
        <Button type="button" variant="outline" size="icon" aria-label={`Copy ${label}`} onClick={copy}>
          <Copy className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}

// The key is shown only here, so no onOpenChange: only the button below can dismiss it.
export const KioskCredentialsDialog: React.FC<KioskCredentialsDialogProps> = ({ kioskId, apiKey, onClose }) => (
  <Dialog open>
    <DialogContent className="max-w-md" showCloseButton={false}>
      <DialogHeader>
        <DialogTitle>Set up this kiosk</DialogTitle>
        <DialogDescription>
          Copy both values to the Raspberry Pi now. The API key won't be shown again. If it's lost, delete this kiosk
          and add it again.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-3">
        <CredentialRow label="KIOSK_ID" value={kioskId} />
        <CredentialRow label="KIOSK_API_KEY" value={apiKey} />
      </div>

      <DialogFooter>
        <Button onClick={onClose}>I've copied both</Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
)
