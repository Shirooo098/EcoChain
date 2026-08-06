import React, { useEffect, useState } from "react"
import { DashboardHeader } from "@/components/dashboard/dashboard-header"
import { UserTable } from "@/components/user-management/user-table"
import { api } from "@/lib/api"
import type { UserEntry, UserRole } from "@/types/user"

export const UserManagementPage: React.FC = () => {
  const [users, setUsers] = useState<UserEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadUsers = async () => {
    setLoading(true)
    setError(null)
    try {
      const { users } = await api.getUsers()
      setUsers(users)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load users")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

const handleRoleChange = async (userId: string, role: UserRole) => {
  const prev = users
  const target = users.find((u) => u.id === userId)
  setUsers((p) => p.map((u) => (u.id === userId ? { ...u, role } : u)))
  try {
    await api.updateUserRole(userId, role)
    await api.logAuditEvent({
      actionType: "update",
      action: `Changed role to ${role}`,
      target: target?.name ?? userId,
    })
  } catch (err) {
    setUsers(prev) // revert on failure
    setError(err instanceof Error ? err.message : "Failed to update role")
  }
}

const handleBanToggle = async (userId: string) => {
  const target = users.find((u) => u.id === userId)
  if (!target) return
  const nextBanned = target.status !== "banned"
  const prev = users
  setUsers((p) =>
    p.map((u) => (u.id === userId ? { ...u, status: nextBanned ? "banned" : "active" } : u))
  )
  try {
    await api.toggleUserBan(userId, nextBanned)
    await api.logAuditEvent({
      actionType: nextBanned ? "update" : "update",
      action: nextBanned ? "Banned user" : "Unbanned user",
      target: target.name,
    })
  } catch (err) {
    setUsers(prev)
    setError(err instanceof Error ? err.message : "Failed to update ban status")
  }
}

const handleRemove = async (userId: string) => {
  const target = users.find((u) => u.id === userId)
  const prev = users
  setUsers((p) => p.filter((u) => u.id !== userId))
  try {
    await api.deleteUser(userId)
    await api.logAuditEvent({
      actionType: "delete",
      action: "Removed user",
      target: target?.name ?? userId,
    })
  } catch (err) {
    setUsers(prev)
    setError(err instanceof Error ? err.message : "Failed to remove user")
  }
}

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors">
      <DashboardHeader />

      <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        <div className="space-y-1">
          <h2 className="ui-label text-2xl font-bold tracking-tight">
            User Management
          </h2>
        </div>

        {error && (
          <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-sm text-muted-foreground ui-label">Loading users...</p>
        ) : (
          <UserTable
            users={users}
            onRoleChange={handleRoleChange}
            onBanToggle={handleBanToggle}
            onRemove={handleRemove}
          />
        )}
      </main>
    </div>
  )
}