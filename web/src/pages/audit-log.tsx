import React, { useState } from "react"
import { AuditLogToolbar } from "@/components/audit-log/audit-log-toolbar"
import { AuditLogTable } from "@/components/audit-log/audit-log-table"
import { TablePagination } from "@/components/ui/table-pagination"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { usePagedQuery } from "@/hooks/use-paged-query"
import { api } from "@/lib/api"
import type { AuditActionType, AuditActorRole } from "@/types/audit"
import { PageShell } from "@/components/layout/page-shell";
import { TableSkeleton } from "@/components/loading/skeletons"

const ACTION_TYPES: AuditActionType[] = ["update", "delete", "kiosk_quarantine"]
const ROLES: AuditActorRole[] = ["admin", "moderator"]
const PAGE_SIZE = 50

export const AuditLogPage: React.FC = () => {
  const [query, setQuery] = useState("")
  const [selectedActionType, setSelectedActionType] = useState<AuditActionType>()
  const [selectedRole, setSelectedRole] = useState<AuditActorRole>()
  const search = useDebouncedValue(query)

  const { data, page, setPage, isPending, error } = usePagedQuery({
    key: "audit-log",
    filters: { search: search.trim(), actionType: selectedActionType, role: selectedRole },
    pageSize: PAGE_SIZE,
    fetchPage: async (params) => {
      const { entries, total } = await api.getAuditLog(params)

      return { rows: entries, total }
    },
  })

  return (
    <PageShell title="Audit Log" description="Track administrative actions and system events across the portal.">
      <AuditLogToolbar
        query={query}
        onQueryChange={setQuery}
        actionTypes={ACTION_TYPES}
        selectedActionType={selectedActionType}
        onActionTypeChange={setSelectedActionType}
        roles={ROLES}
        selectedRole={selectedRole}
        onRoleChange={setSelectedRole}
      />
      {error && <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">{error.message || "Failed to load audit log"}</div>}
      {isPending ? (
        <TableSkeleton label="Loading audit log" columns={["Timestamp", "User", "Action", "Target", "IP address"]} />
      ) : (
        <>
          <AuditLogTable entries={data?.rows ?? []} />
          <TablePagination page={page} pageSize={PAGE_SIZE} total={data?.total ?? 0} onPageChange={setPage} />
        </>
      )}
    </PageShell>
  )
}
