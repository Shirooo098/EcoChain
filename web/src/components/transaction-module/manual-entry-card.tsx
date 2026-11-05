import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Keyboard } from "lucide-react"

export interface ManualEntryCardProps {
  value: string
  onChange: (value: string) => void
  onVerify: () => void
  busy: boolean
}

export const ManualEntryCard: React.FC<ManualEntryCardProps> = ({
  value,
  onChange,
  onVerify,
  busy,
}) => {
  return (
    <Card>
      <CardContent className="p-4 sm:p-5 space-y-3">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
            <Keyboard className="h-4 w-4 text-muted-foreground" />
          </div>
          <div>
            <h3 className="font-semibold text-sm ui-label">Manual entry</h3>
            <p className="text-xs text-muted-foreground ui-label">
              Camera unavailable? Type the transaction code printed on the kiosk receipt.
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            aria-label="Transaction code"
            placeholder="TXN-00000"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !busy && onVerify()}
            className="flex-1"
          />
          <Button onClick={onVerify} disabled={busy} className="w-full sm:w-auto">
            Verify
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}