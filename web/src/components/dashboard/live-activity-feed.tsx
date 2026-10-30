import React from "react"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowUpRight } from "lucide-react"

export interface ActivityEntry {
  transactionId: string
  kiosk: string
  materials: string[]
  weight: string
  time: string
}

export interface LiveActivityFeedProps {
  entries: ActivityEntry[]
  onViewAll?: () => void
}

export const LiveActivityFeed: React.FC<LiveActivityFeedProps> = ({
  entries,
  onViewAll,
}) => {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle className="text-base font-semibold ui-label">
          Activity Feed
        </CardTitle>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-sm font-medium text-link inline-flex items-center gap-1 hover:underline"
          >
            View all transactions
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border ui-label">
                <th className="pb-2 font-medium">Transaction ID</th>
                <th className="pb-2 font-medium">Kiosk</th>
                <th className="pb-2 font-medium">Materials</th>
                <th className="pb-2 font-medium">Weight</th>
                <th className="pb-2 font-medium text-right">Time</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr
                  key={entry.transactionId}
                  className="border-b border-border last:border-0"
                >
                  <td className="py-3 font-medium">{entry.transactionId}</td>
                  <td className="py-3 text-muted-foreground">
                    {entry.kiosk}
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {entry.materials.map((material) => (
                        <Badge key={material} variant="outline">{material}</Badge>
                      ))}
                    </div>
                  </td>
                  <td className="py-3">{entry.weight}</td>
                  <td className="py-3 text-right text-muted-foreground">
                    {entry.time}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  )
}