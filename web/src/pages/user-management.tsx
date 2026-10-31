import React, { useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { UserTable, type UserFilters } from "@/components/user-management/user-table"
import { TablePagination } from "@/components/ui/table-pagination"
import { api } from "@/lib/api"
import { useDebouncedValue } from "@/hooks/use-debounced-value"
import { usePagedQuery } from "@/hooks/use-paged-query"
import type { Role } from "@/types/auth"
import { PageShell } from "@/components/layout/page-shell";
import { TableSkeleton } from "@/components/loading/skeletons"

const PAGE_SIZE = 10

export const UserManagementPage: React.FC = () => {
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState<UserFilters>({ search: "", barangay: "", statuses: [], roles: [] })
  const [actionError, setActionError] = useState<string | null>(null)
  const search = useDebouncedValue(filters.search)
  const barangay = useDebouncedValue(filters.barangay)

  const { data, page, setPage, isPending, error } = usePagedQuery({
    key: "users",
    filters: { search: search.trim(), barangay: barangay.trim(), role: filters.roles, status: filters.statuses },
    pageSize: PAGE_SIZE,
    fetchPage: async (params) => {
      const { users, total } = await api.getUsers(params)

      return { rows: users, total }
    },
  })

  const runAction = async <T,>(action: () => Promise<T>, failure: string) => {
    setActionError(null)

    try {
      await action()
    } catch (err) {
      setActionError(err instanceof Error ? err.message : failure)
    } finally {
      await queryClient.invalidateQueries({ queryKey: ["users"] })
    }
  }

  const handleRoleChange = (userId: string, role: Role) =>
    runAction(() => api.updateUserRole(userId, role), "Failed to update role")

  const handleBan = (userId: string, banReason: string, banExpiresIn?: number) =>
    runAction(() => api.toggleUserBan(userId, true, banReason, banExpiresIn), "Failed to ban user")

  const handleUnban = (userId: string) =>
    runAction(() => api.toggleUserBan(userId, false), "Failed to unban user")

  const handleRemove = (userId: string) =>
    runAction(() => api.deleteUser(userId), "Failed to remove user")

  const errorMessage = actionError ?? (error ? error.message || "Failed to load users" : null)

  return (
    <PageShell
      title="User Management"
      description="Review portal users, change their roles, and ban or remove accounts."
    >

      {errorMessage && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {errorMessage}
        </div>
      )}

      {isPending ? (
        <TableSkeleton
          label="Loading users"
          columns={["User", "Barangay", "Role", "Points Balance", "Status", "Ban Duration", "Actions"]}
        />
      ) : (
        <>
          <UserTable
            users={data?.rows ?? []}
            filters={filters}
            onFiltersChange={setFilters}
            onRoleChange={handleRoleChange}
            onBan={handleBan}
            onUnban={handleUnban}
            onRemove={handleRemove}
          />
          <TablePagination page={page} pageSize={PAGE_SIZE} total={data?.total ?? 0} onPageChange={setPage} />
        </>
      )}
    </PageShell>
  )
}
