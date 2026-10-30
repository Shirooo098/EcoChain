import React, { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { AuditLogToolbar } from "@/components/audit-log/audit-log-toolbar"
import { AuditLogTable } from "@/components/audit-log/audit-log-table"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"
import type { AuditLogEntry, AuditActionType, AuditActorRole } from "@/types/audit"

const ACTION_TYPES: AuditActionType[] = ["update", "delete", "kiosk_quarantine"]
const ROLES: AuditActorRole[] = ["admin", "moderator"]
const PAGE_SIZE = 50

export const AuditLogPage: React.FC = () => {
  const [query, setQuery] = useState("")
  const [entries, setEntries] = useState<AuditLogEntry[]>([])
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedActionType, setSelectedActionType] = useState<AuditActionType>()
  const [selectedRole, setSelectedRole] = useState<AuditActorRole>()

  const updateQuery = (value: string) => { setQuery(value); setOffset(0) }
  const updateActionType = (value?: AuditActionType) => { setSelectedActionType(value); setOffset(0) }
  const updateRole = (value?: AuditActorRole) => { setSelectedRole(value); setOffset(0) }

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)
    api.getAuditLog({
      limit: PAGE_SIZE,
      offset,
      search: query,
      actionType: selectedActionType,
      role: selectedRole,
      signal: controller.signal,
    }).then((response) => {
      if (controller.signal.aborted) return
      setEntries(response.entries)
      setHasMore(response.hasMore ?? false)
    }).catch((err) => {
      if (controller.signal.aborted) return
      setError(err instanceof Error ? err.message : "Failed to load audit log")
      setEntries([])
      setHasMore(false)
    }).finally(() => {
      if (!controller.signal.aborted) setLoading(false)
    })

    return () => controller.abort()
  }, [offset, query, selectedActionType, selectedRole])

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader />
      <main className="mx-auto max-w-7xl space-y-6 p-6">
        <div className="space-y-1">
          <h2 className="ui-label text-2xl font-bold tracking-tight">Audit Log</h2>
          <p className="ui-label text-muted-foreground">Track administrative actions and system events across the portal.</p>
        </div>
        <AuditLogToolbar
          query={query}
          onQueryChange={updateQuery}
          actionTypes={ACTION_TYPES}
          selectedActionType={selectedActionType}
          onActionTypeChange={updateActionType}
          roles={ROLES}
          selectedRole={selectedRole}
          onRoleChange={updateRole}
        />
        {error && <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">{error}</div>}
        {loading ? (
          <p role="status" className="text-sm text-muted-foreground ui-label">Loading audit log...</p>
        ) : (
          <>
            <AuditLogTable entries={entries} />
            <div className="flex justify-end gap-2">
              <Button variant="outline" disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Previous</Button>
              <Button variant="outline" disabled={!hasMore || loading} onClick={() => setOffset(offset + PAGE_SIZE)}>Next</Button>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
