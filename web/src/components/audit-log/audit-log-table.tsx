import React, { useMemo, useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import type { AuditActionType, AuditLogEntry } from "@/types/audit"

export interface AuditLogTableProps {
  entries: AuditLogEntry[]
  pageSize?: number
}

const actionConfig: Record<AuditActionType, { label: string; className: string }> = {
  create: { label: "Create", className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400" },
  update: { label: "Update", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  delete: { label: "Delete", className: "bg-red-500/10 text-red-600 dark:text-red-400" },
  login: { label: "Login", className: "bg-muted text-muted-foreground" },
  approval: { label: "Approval", className: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  export: { label: "Export", className: "bg-amber-500/10 text-amber-600 dark:text-amber-400" },
  access_denied: { label: "Access Denied", className: "bg-red-500/10 text-red-600 dark:text-red-400" },
}

export const AuditLogTable: React.FC<AuditLogTableProps> = ({ entries, pageSize = 15 }) => {
  const [currentPage, setCurrentPage] = useState(1)

  // If the incoming entries list shrinks (e.g. new search/filter applied)
  // and the current page no longer exists, snap back to a valid page.
  const totalPages = Math.max(1, Math.ceil(entries.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedEntries = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return entries.slice(start, start + pageSize)
  }, [entries, safePage, pageSize])

  const pageNumbers = useMemo(() => {
    const pages: (number | "ellipsis")[] = []
    const windowSize = 1

    for (let page = 1; page <= totalPages; page++) {
      const isEdge = page === 1 || page === totalPages
      const isNearCurrent = Math.abs(page - safePage) <= windowSize

      if (isEdge || isNearCurrent) {
        pages.push(page)
      } else if (pages[pages.length - 1] !== "ellipsis") {
        pages.push("ellipsis")
      }
    }

    return pages
  }, [totalPages, safePage])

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
              </tr>
            </thead>
            <tbody>
              {paginatedEntries.map((entry) => {
                const config = actionConfig[entry.actionType]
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
                  </tr>
                )
              })}
              {entries.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-muted-foreground ui-label">
                    No audit events match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {entries.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-muted-foreground ui-label">
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, entries.length)} of {entries.length} events
            </p>

            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={safePage === 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              {pageNumbers.map((page, idx) =>
                page === "ellipsis" ? (
                  <span key={`ellipsis-${idx}`} className="px-2 text-sm text-muted-foreground">
                    …
                  </span>
                ) : (
                  <Button
                    key={page}
                    variant={page === safePage ? "default" : "outline"}
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => setCurrentPage(page)}
                  >
                    {page}
                  </Button>
                )
              )}

              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={safePage === totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}