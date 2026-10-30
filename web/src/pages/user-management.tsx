import React, { useEffect, useState } from "react"
import { UserTable } from "@/components/user-management/user-table"
import { api } from "@/lib/api"
import type { Role } from "@/types/auth"
import type { UserEntry } from "@/types/user"
import { PageShell } from "@/components/layout/page-shell";
import { TableSkeleton } from "@/components/loading/skeletons"

export const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<UserEntry[]>([])
  const [loaded, setLoaded] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const loadUsers = async () => {
    setError(null)

    try {
      const { users } = await api.getUsers()
      setUsers(users)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users")
    } finally {
      setLoaded(true)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const handleRoleChange = async (userId: string, role: Role) => {
    const prev = users
    setUsers((p) => p.map((u) => (u.id === userId ? { ...u, role } : u)))

    try {
      await api.updateUserRole(userId, role)
    } catch (err) {
      setUsers(prev) // revert on failure
      setError(err instanceof Error ? err.message : "Failed to update role")
    }
  }

  const handleBan = async (userId: string, banReason: string, banExpiresIn?: number) => {
  const target = users.find((u) => u.id === userId)

  if (!target) return
  const prev = users

  const banExpires = banExpiresIn
    ? new Date(Date.now() + banExpiresIn * 1000).toISOString()
    : null

  setUsers((p) =>
    p.map((u) => (u.id === userId ? { ...u, status: "banned", banExpires } : u))
  )

    try {
      await api.toggleUserBan(userId, true, banReason, banExpiresIn)
  } catch (err) {
    setUsers(prev)
    setError(err instanceof Error ? err.message : "Failed to ban user")
  }
}

  const handleUnban = async (userId: string) => {
    const target = users.find((u) => u.id === userId)

    if (!target) return
    const prev = users
    setUsers((p) => p.map((u) => (u.id === userId ? { ...u, status: "active" } : u)))

    try {
      await api.toggleUserBan(userId, false)
    } catch (err) {
      setUsers(prev)
      setError(err instanceof Error ? err.message : "Failed to unban user")
    }
  }

  const handleRemove = async (userId: string) => {
    const prev = users
    setUsers((p) => p.filter((u) => u.id !== userId))

    try {
      await api.deleteUser(userId)
    } catch (err) {
      setUsers(prev)
      setError(err instanceof Error ? err.message : "Failed to remove user")
    }
  }

  return (
    <PageShell
      title="User Management"
      description="Review portal users, change their roles, and ban or remove accounts."
    >

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {!loaded ? (
        <TableSkeleton
          label="Loading users"
          columns={["User", "Barangay", "Role", "Points Balance", "Status", "Ban Duration", "Actions"]}
        />
      ) : (
        <UserTable
          users={users}
          onRoleChange={handleRoleChange}
          onBan={handleBan}
          onUnban={handleUnban}
          onRemove={handleRemove}
        />
      )}
    </PageShell>
  )
}
