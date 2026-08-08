import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { MapPin } from "lucide-react"
import { cn } from "@/lib/utils"
import type { KioskEntry, KioskStatus } from "@/components/kiosk-monitoring/kiosk-table"

export interface KioskMapPreviewProps {
  kiosks: KioskEntry[]
}

const statusPinClass: Record<KioskStatus, string> = {
  online: "text-emerald-500",
  offline: "text-red-500",
  maintenance: "text-amber-500",
}

export const KioskMapPreview: React.FC<KioskMapPreviewProps> = ({
  kiosks,
}) => {
  return (
    <Card>
      <CardContent className="h-56 flex items-center justify-center gap-6">
        {kiosks.map((kiosk) => (
          <MapPin
            key={kiosk.id}
            className={cn("h-6 w-6", statusPinClass[kiosk.status])}
            aria-label={`${kiosk.id} - ${kiosk.status}`}
          />
        ))}
      </CardContent>
    </Card>
  )
}