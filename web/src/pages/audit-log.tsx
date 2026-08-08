import React, { useEffect, useMemo, useState } from "react"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { AuditLogToolbar } from "@/components/audit-log/audit-log-toolbar"
import { AuditLogTable } from "@/components/audit-log/audit-log-table"
import { api } from "@/lib/api"
import type { AuditLogEntry, AuditActionType } from "@/types/audit"

// audit.ts only exports the union type, not a value array, so it's listed here.
// Keep this in sync with AuditActionType in types/audit.ts.
const ALL_ACTION_TYPES: AuditActionType[] = [
  "create",
  "update",
  "delete",
  "login",
  "approval",
  "export",
  "access_denied",
]

const ALL_ROLES = ["user", "moderator", "admin"]

export const AuditLogPage: React.FC = () => {
  const [query, setQuery] = useState("")
  const [entries, setEntries] = useState<AuditLogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedActionTypes, setSelectedActionTypes] = useState<AuditActionType[]>([])
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])

  useEffect(() => {
    api
      .getAuditLog()
      .then(({ entries }) => setEntries(entries))
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load audit log"))
      .finally(() => setLoading(false))
  }, [])

  const filteredEntries = useMemo(() => {
    return entries.filter((entry) => {
      const haystack = `${entry.actor.name} ${entry.action} ${entry.target}`.toLowerCase()
      const matchesQuery = haystack.includes(query.toLowerCase())

      const matchesActionType =
        selectedActionTypes.length === 0 || selectedActionTypes.includes(entry.actionType)

      const matchesRole =
        selectedRoles.length === 0 || selectedRoles.includes(entry.actor.role)

      return matchesQuery && matchesActionType && matchesRole
    })
  }, [entries, query, selectedActionTypes, selectedRoles])

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader />

      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <div className="space-y-1">
          <h2 className="ui-label text-2xl font-bold tracking-tight">
            Audit Log
          </h2>
          <p className="ui-label text-muted-foreground">
            Track administrative actions and system events across the portal.
          </p>
        </div>

        <AuditLogToolbar
          query={query}
          onQueryChange={setQuery}
          actionTypes={ALL_ACTION_TYPES}
          selectedActionTypes={selectedActionTypes}
          onActionTypesChange={setSelectedActionTypes}
          roles={ALL_ROLES}
          selectedRoles={selectedRoles}
          onRolesChange={setSelectedRoles}
        />

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-muted-foreground ui-label">Loading audit log...</p>
        ) : (
          <AuditLogTable entries={filteredEntries} />
        )}
      </main>
    </div>
  )
}