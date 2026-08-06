import React, { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table"
import { Avatar } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu"
import { Search, Filter, BadgeCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { UserActionsMenu } from "@/components/user-management/user-actions-menu"
import type { UserEntry, UserRole, UserStatus } from "@/types/user"

export interface UserTableProps {
  users: UserEntry[]
  onRoleChange: (userId: string, role: UserRole) => void
  onBan: (userId: string, banReason: string, banExpiresIn?: number) => void
  onUnban: (userId: string) => void
  onRemove: (userId: string) => void
}

const statusConfig: Record<UserStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "text-emerald-600 dark:text-emerald-400" },
  banned: { label: "Banned", className: "text-red-600 dark:text-red-400" },
}

const roleConfig: Record<UserRole, { label: string; className: string }> = {
  admin: { label: "Admin", className: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  moderator: { label: "Moderator", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  user: { label: "User", className: "bg-muted text-muted-foreground" },
}

const allStatuses: UserStatus[] = ["active", "banned"]
const allRoles: UserRole[] = ["admin", "moderator", "user"]

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

export const UserTable: React.FC<UserTableProps> = ({
  users,
  onRoleChange,
  onBan,
  onUnban,
  onRemove,
}) => {
  const [query, setQuery] = useState("")
  const [barangayFilter, setBarangayFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<Set<UserStatus>>(new Set())
  const [roleFilter, setRoleFilter] = useState<Set<UserRole>>(new Set())

  const toggleStatus = (status: UserStatus) => {
    setStatusFilter((prev) => {
      const next = new Set(prev)
      next.has(status) ? next.delete(status) : next.add(status)
      return next
    })
  }

  const toggleRole = (role: UserRole) => {
    setRoleFilter((prev) => {
      const next = new Set(prev)
      next.has(role) ? next.delete(role) : next.add(role)
      return next
    })
  }

  const clearFilters = () => {
    setStatusFilter(new Set())
    setRoleFilter(new Set())
  }

  const activeFilterCount = statusFilter.size + roleFilter.size

  const filteredUsers = users.filter((user) => {
    const haystack = `${user.name} ${user.id}`.toLowerCase()
    const matchesQuery = haystack.includes(query.toLowerCase())
    const matchesBarangay = user.barangay
      .toLowerCase()
      .includes(barangayFilter.toLowerCase())
    const matchesStatus = statusFilter.size === 0 || statusFilter.has(user.status)
    const matchesRole = roleFilter.size === 0 || roleFilter.has(user.role)
    return matchesQuery && matchesBarangay && matchesStatus && matchesRole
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

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="outline" size="sm" className="gap-2 relative" />
              }
            >
              <Filter className="h-4 w-4" />
              Filter
              {activeFilterCount > 0 && (
                <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-medium text-primary-foreground">
                  {activeFilterCount}
                </span>
              )}
            </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
  <DropdownMenuGroup>
    <DropdownMenuLabel>Status</DropdownMenuLabel>
    {allStatuses.map((status) => (
      <DropdownMenuCheckboxItem
        key={status}
        checked={statusFilter.has(status)}
        onCheckedChange={() => toggleStatus(status)}
      >
        {statusConfig[status].label}
      </DropdownMenuCheckboxItem>
    ))}
  </DropdownMenuGroup>

  <DropdownMenuSeparator />

  <DropdownMenuGroup>
    <DropdownMenuLabel>Role</DropdownMenuLabel>
    {allRoles.map((role) => (
      <DropdownMenuCheckboxItem
        key={role}
        checked={roleFilter.has(role)}
        onCheckedChange={() => toggleRole(role)}
      >
        {roleConfig[role].label}
      </DropdownMenuCheckboxItem>
    ))}
  </DropdownMenuGroup>

  {activeFilterCount > 0 && (
    <>
      <DropdownMenuSeparator />
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-center text-xs"
        onClick={clearFilters}
      >
        Clear filters
      </Button>
    </>
  )}
</DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="ui-label">
              <TableHead>User</TableHead>
              <TableHead>Barangay</TableHead>
              <TableHead>Role</TableHead>
              <TableHead className="text-right">Points Balance</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => {
              const status = statusConfig[user.status]
              const role = roleConfig[user.role]
              return (
                <TableRow key={user.id}>
                  <TableCell>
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
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {user.barangay}
                  </TableCell>
                  <TableCell>
                    <span className={cn("inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium", role.className)}>
                      {role.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {user.pointsBalance.toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", status.className)}>
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {status.label}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                      <UserActionsMenu
                        user={user}
                        onRoleChange={onRoleChange}
                        onBan={onBan}
                        onUnban={onUnban}
                        onRemove={onRemove}
                      />
                  </TableCell>
                </TableRow>
              )
            })}
            {filteredUsers.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-6 text-center text-muted-foreground ui-label">
                  No users match your filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}