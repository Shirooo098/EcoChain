import React, { useEffect, useState } from "react"
import { AuditLogToolbar } from "@/components/audit-log/audit-log-toolbar"
import { AuditLogTable } from "@/components/audit-log/audit-log-table"
import { Button } from "@/components/ui/button"
import { api } from "@/lib/api"
import type { AuditLogEntry, AuditActionType, AuditActorRole } from "@/types/audit"
import { PageShell } from "@/components/layout/page-shell";
import { TableSkeleton } from "@/components/loading/skeletons"

const ACTION_TYPES: AuditActionType[] = ["update", "delete", "kiosk_quarantine"]
const ROLES: AuditActorRole[] = ["admin", "moderator"]
const PAGE_SIZE = 50

export const AuditLogPage: React.FC = () => {
  const [query, setQuery] = useState("")
  const [entries, setEntries] = useState<AuditLogEntry[]>([])
  const [offset, setOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [loaded, setLoaded] = useState(false)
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
      if (controller.signal.aborted) return
      setLoading(false)
      setLoaded(true)
    })

    return () => controller.abort()
  }, [offset, query, selectedActionType, selectedRole])

  return (
    <PageShell title="Audit Log" description="Track administrative actions and system events across the portal.">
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
      {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</div>}
      {!loaded ? (
        <TableSkeleton label="Loading audit log" columns={["Timestamp", "User", "Action", "Target", "IP address"]} />
      ) : (
        <>
          <AuditLogTable entries={entries} />
          <div className="flex justify-end gap-2">
            <Button variant="outline" disabled={offset === 0 || loading} onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}>Previous</Button>
            <Button variant="outline" disabled={!hasMore || loading} onClick={() => setOffset(offset + PAGE_SIZE)}>Next</Button>
          </div>
        </>
      )}
    </PageShell>
  )
}
