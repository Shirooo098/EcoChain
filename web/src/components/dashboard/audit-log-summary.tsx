import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Link } from "react-router-dom"
import type { AuditLogEntry } from "@/types/audit"

export interface AuditLogSummaryProps {
  entries: AuditLogEntry[]
}

export const AuditLogSummary: React.FC<AuditLogSummaryProps> = ({ entries }) => {
  const recent = entries.slice(0, 5)

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="ui-label text-base font-semibold">
          Recent Activity
        </CardTitle>
        <Link
          to="/audit-log"
          className="text-xs text-primary hover:underline ui-label"
        >
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground ui-label">No recent activity.</p>
        ) : (
          <ul className="space-y-3">
            {recent.map((entry) => (
              <li key={entry.id} className="flex items-start justify-between gap-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate">
                    <span className="font-medium">{entry.actor.name}</span>{" "}
                    <span className="text-muted-foreground ui-label">{entry.action}</span>
                  </p>
                  <p className="truncate text-xs text-muted-foreground ui-label">
                    {entry.target}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground ui-label">
                  {entry.timestamp}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}