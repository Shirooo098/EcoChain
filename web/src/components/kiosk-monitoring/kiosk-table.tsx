import React, { useState } from "react"
import {
  Card,
  CardHeader,
  CardContent,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Search, CircleCheck, AlertTriangle, Wrench } from "lucide-react"
import { cn } from "@/lib/utils"

export type KioskStatus = "online" | "offline" | "maintenance"

export interface KioskFillLevels {
  plastic: number
  paperCardboard: number
  glass: number
  metal: number
}

export interface KioskEntry {
  id: string
  location: string
  status: KioskStatus
  fillLevels: KioskFillLevels
  lastSync: string
}

export interface KioskTableProps {
  kiosks: KioskEntry[]
}

const statusConfig: Record<KioskStatus, { label: string; icon: typeof CircleCheck; className: string }> = {
  online: {
    label: "Online",
    icon: CircleCheck,
    className: "bg-success/10 text-success",
  },
  offline: {
    label: "Offline",
    icon: AlertTriangle,
    className: "bg-destructive/10 text-destructive",
  },
  maintenance: {
    label: "Maintenance",
    icon: Wrench,
    className: "bg-warning/10 text-warning",
  },
}

const StatusPill: React.FC<{ status: KioskStatus }> = ({ status }) => {
  const config = statusConfig[status]
  const Icon = config.icon

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        config.className
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {config.label}
    </span>
  )
}

const fillSegments: Array<{ key: keyof KioskFillLevels; label: string; className: string }> = [
  { key: "plastic", label: "Plastic", className: "bg-waste-plastic" },
  { key: "paperCardboard", label: "Paper", className: "bg-waste-paper" },
  { key: "glass", label: "Glass", className: "bg-waste-glass" },
  { key: "metal", label: "Metal", className: "bg-waste-metal" },
]

const FillLegend: React.FC = () => (
  <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
    {fillSegments.map((segment) => (
      <li key={segment.key} className="flex items-center gap-1.5">
        <span className={cn("size-2 rounded-full", segment.className)} />
        {segment.label}
      </li>
    ))}
  </ul>
)

const FillLevelBar: React.FC<{ levels: KioskFillLevels }> = ({ levels }) => {
  const total = Object.values(levels).reduce((sum, v) => sum + v, 0)
  const description = fillSegments.map((segment) => `${segment.label} ${levels[segment.key]}%`).join(", ")

  const breakdown = fillSegments
    .flatMap((segment) => (levels[segment.key] > 0 ? [`${segment.label} ${levels[segment.key]}%`] : []))
    .join(" · ")

  return (
    <div className="space-y-1">
      <div className="flex items-center gap-3">
        <div
          role="img"
          aria-label={description}
          title={description}
          className="flex shrink-0 items-center gap-0.5 h-2 w-32 rounded-full overflow-hidden bg-muted"
        >
          {fillSegments.map(
            (segment) =>
              levels[segment.key] > 0 && (
                <div
                  key={segment.key}
                  className={segment.className}
                  style={{ width: `${levels[segment.key]}%`, height: "100%" }}
                />
              )
          )}
          {total < 100 && (
            <div style={{ width: `${100 - total}%`, height: "100%" }} />
          )}
        </div>
        <span aria-hidden="true" className="whitespace-nowrap text-xs font-medium tabular-nums">
          {total}% full
        </span>
      </div>
      {/* Text twin of the segments so fill isn't read from colour alone; the bar's aria-label covers screen readers */}
      {breakdown && (
        <p aria-hidden="true" className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
          {breakdown}
        </p>
      )}
    </div>
  )
}

export const KioskTable: React.FC<KioskTableProps> = ({ kiosks }) => {
  const [query, setQuery] = useState("")

  const filteredKiosks = kiosks.filter((kiosk) => {
    const haystack = `${kiosk.id} ${kiosk.location}`.toLowerCase()

    return haystack.includes(query.toLowerCase())
  })

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-3 space-y-0">
        <div className="relative flex-1">
          <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            aria-label="Search kiosks"
            placeholder="Search kiosks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <FillLegend />
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border ui-label">
                <th className="pb-2 font-medium">Kiosk ID &amp; Location</th>
                <th className="pb-2 font-medium">Status</th>
                <th className="pb-2 font-medium">Fill Levels</th>
                <th className="pb-2 font-medium text-right">Last Sync</th>
              </tr>
            </thead>
            <tbody>
              {filteredKiosks.map((kiosk) => (
                <tr key={kiosk.id} className="border-b border-border last:border-0">
                  <td className="py-3">
                    <div className="font-semibold">{kiosk.id}</div>
                    <div className="text-xs text-muted-foreground">
                      {kiosk.location}
                    </div>
                  </td>
                  <td className="py-3">
                    <StatusPill status={kiosk.status} />
                  </td>
                  <td className="py-3">
                    <FillLevelBar levels={kiosk.fillLevels} />
                  </td>
                  <td className="py-3 text-right text-muted-foreground">
                    {kiosk.lastSync}
                  </td>
                </tr>
              ))}
              {filteredKiosks.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="py-6 text-center text-muted-foreground ui-label"
                  >
                    No kiosks match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}