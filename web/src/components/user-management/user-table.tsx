import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Search, Filter, BadgeCheck, MoreVertical } from "lucide-react"
import { cn } from "@/lib/utils"

export type UserStatus = "active" | "suspended" | "pending"

export interface UserEntry {
  id: string
  name: string
  avatarUrl?: string
  verified: boolean
  barangay: string
  pointsBalance: number
  status: UserStatus
}

export interface UserTableProps {
  users: UserEntry[]
  onFilterClick?: () => void
  onUserActionsClick?: (user: UserEntry) => void
}

const statusConfig: Record<UserStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "text-emerald-600 dark:text-emerald-400" },
  suspended: { label: "Suspended", className: "text-red-600 dark:text-red-400" },
  pending: { label: "Pending", className: "text-amber-600 dark:text-amber-400" },
}

const StatusPill: React.FC<{ status: UserStatus }> = ({ status }) => {
  const config = statusConfig[status]
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", config.className)}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {config.label}
    </span>
  )
}

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

export const UserTable: React.FC<UserTableProps> = ({
  users,
  onFilterClick,
  onUserActionsClick,
}) => {
  const [query, setQuery] = useState("")
  const [barangayFilter, setBarangayFilter] = useState("")

  const filteredUsers = users.filter((user) => {
    const haystack = `${user.name} ${user.id}`.toLowerCase()
    const matchesQuery = haystack.includes(query.toLowerCase())
    const matchesBarangay = user.barangay
      .toLowerCase()
      .includes(barangayFilter.toLowerCase())
    return matchesQuery && matchesBarangay
  })

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users by name, email, or ID..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </div>
          <Input
            placeholder="Filter by barangay"
            value={barangayFilter}
            onChange={(e) => setBarangayFilter(e.target.value)}
            className="w-48"
          />
          <Button variant="outline" size="sm" onClick={onFilterClick} className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground border-b border-border ui-label">
                <th className="pb-2 font-medium">User</th>
                <th className="pb-2 font-medium">Barangay</th>
                <th className="pb-2 font-medium text-right">Points Balance</th>
                <th className="pb-2 font-medium text-right">Status</th>
                <th className="pb-2 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b border-border last:border-0">
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={user.avatarUrl}
                        alt={user.name}
                        fallback={getInitials(user.name)}
                      />
                      <div>
                        <div className="flex items-center gap-1 font-semibold">
                          {user.name}
                          {user.verified && (
                            <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {user.id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 text-muted-foreground">{user.barangay}</td>
                  <td className="py-3 text-right font-medium">
                    {user.pointsBalance.toLocaleString()}
                  </td>
                  <td className="py-3 text-right font-medium">
                    <StatusPill status={user.status} />
                  </td>
                  <td className="py-3 text-right">
                    <button
                      onClick={() => onUserActionsClick?.(user)}
                      className="p-1 rounded-md hover:bg-muted outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      aria-label={`Actions for ${user.name}`}
                    >
                      <MoreVertical className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-muted-foreground ui-label">
                    No users match your search.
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