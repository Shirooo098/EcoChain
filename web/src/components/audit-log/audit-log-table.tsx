import React from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { AuditActionType, AuditLogEntry } from "@/types/audit"

export interface AuditLogTableProps {
  entries: AuditLogEntry[]
}

const actionConfig: Record<AuditActionType, { label: string; className: string }> = {
  update: { label: "Update", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  delete: { label: "Delete", className: "bg-red-500/10 text-red-600 dark:text-red-400" },
  kiosk_quarantine: { label: "Kiosk quarantine", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({ entries }) => {
  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border ui-label">
                <th className="pb-2 font-medium">Timestamp</th>
                <th className="pb-2 font-medium">User</th>
                <th className="pb-2 font-medium">Action</th>
                <th className="pb-2 font-medium">Target</th>
                <th className="pb-2 font-medium">IP address</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => {
                const config = actionConfig[entry.actionType as AuditActionType] ?? {
                  label: entry.actionType,
                  className: "bg-muted text-muted-foreground",
                }

                return (
                  <tr key={entry.id} className="border-b border-border last:border-0">
                    <td className="py-3 text-muted-foreground whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="py-3">
                      <div className="font-medium">{entry.actor.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {entry.actor.role}
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <Badge className={cn("border-transparent", config.className)}>
                          {config.label}
                        </Badge>
                        <span className="text-muted-foreground">{entry.action}</span>
                      </div>
                    </td>
                    <td className="py-3">{entry.target}</td>
                    <td className="py-3 whitespace-nowrap">{entry.ipAddress ?? "Hidden"}</td>
                  </tr>
                )
              })}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-muted-foreground ui-label">
                    No audit events match your search.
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
