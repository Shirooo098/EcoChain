import React, { useState } from "react"
import {
  Card,
  CardHeader,
  CardContent,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, CircleCheck, AlertTriangle, Wrench } from "lucide-react"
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
  onFilterClick?: () => void
}

const statusConfig: Record<KioskStatus, { label: string; icon: typeof CircleCheck; className: string }> = {
  online: {
    label: "Online",
    icon: CircleCheck,
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
  },
  offline: {
    label: "Offline",
    icon: AlertTriangle,
    className: "bg-red-500/10 text-red-600 dark:text-red-400",
  },
  maintenance: {
    label: "Maintenance",
    icon: Wrench,
    className: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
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

const fillSegments: Array<{ key: keyof KioskFillLevels; className: string }> = [
  { key: "plastic", className: "bg-blue-500" },
  { key: "paperCardboard", className: "bg-amber-500" },
  { key: "glass", className: "bg-emerald-500" },
  { key: "metal", className: "bg-muted-foreground" },
]

const FillLevelBar: React.FC<{ levels: KioskFillLevels }> = ({ levels }) => {
  const total = Object.values(levels).reduce((sum, v) => sum + v, 0)

  return (
    <div className="flex items-center gap-0.5 h-2 w-32 rounded-full overflow-hidden bg-muted">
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
  )
}

export const KioskTable: React.FC<KioskTableProps> = ({
  kiosks,
  onFilterClick,
}) => {
  const [query, setQuery] = useState("")

  const filteredKiosks = kiosks.filter((kiosk) => {
    const haystack = `${kiosk.id} ${kiosk.location}`.toLowerCase()

    return haystack.includes(query.toLowerCase())
  })

  return (
    <Card>
      <CardHeader className="flex-row items-center gap-3 space-y-0">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search kiosks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <Button variant="outline" size="sm" onClick={onFilterClick} className="gap-2">
          <Filter className="h-4 w-4" />
          Filter
        </Button>
      </CardHeader>
      <CardContent>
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