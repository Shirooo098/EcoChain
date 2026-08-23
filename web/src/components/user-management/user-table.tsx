import React, { useMemo, useState } from "react"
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
import { Search, Filter, BadgeCheck, ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { UserActionsMenu } from "@/components/user-management/user-actions-menu"
import type { Role } from "@/types/auth"
import type { UserEntry, UserStatus } from "@/types/user"

export interface UserTableProps {
  users: UserEntry[]
  onRoleChange: (userId: string, role: Role) => void
  onBan: (userId: string, banReason: string, banExpiresIn?: number) => void
  onUnban: (userId: string) => void
  onRemove: (userId: string) => void
  pageSize?: number
}

const statusConfig: Record<UserStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "text-emerald-600 dark:text-emerald-400" },
  banned: { label: "Banned", className: "text-red-600 dark:text-red-400" },
}

const roleConfig: Record<Role, { label: string; className: string }> = {
  admin: { label: "Admin", className: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  moderator: { label: "Moderator", className: "bg-blue-500/10 text-blue-600 dark:text-blue-400" },
  user: { label: "User", className: "bg-muted text-muted-foreground" },
}

const allStatuses: UserStatus[] = ["active", "banned"]
const allRoles: Role[] = ["admin", "moderator", "user"]

const getInitials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()

const formatBanDuration = (banExpires?: string | null) => {
  if (!banExpires) return "Permanent"

  const expiresDate = new Date(banExpires)
  const now = new Date()
  const diffMs = expiresDate.getTime() - now.getTime()

  if (diffMs <= 0) return "Expired"

  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24))
  if (diffDays === 1) return "1 day left"
  if (diffDays < 30) return `${diffDays} days left`

  return expiresDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export const UserTable: React.FC<UserTableProps> = ({
  users,
  onRoleChange,
  onBan,
  onUnban,
  onRemove,
  pageSize = 10,
}) => {
  const [query, setQuery] = useState("")
  const [barangayFilter, setBarangayFilter] = useState("")
  const [statusFilter, setStatusFilter] = useState<Set<UserStatus>>(new Set())
  const [roleFilter, setRoleFilter] = useState<Set<Role>>(new Set())
  const [currentPage, setCurrentPage] = useState(1)

  const toggleStatus = (status: UserStatus) => {
    setStatusFilter((prev) => {
      const next = new Set(prev)
      next.has(status) ? next.delete(status) : next.add(status)
      return next
    })
    setCurrentPage(1)
  }

  const toggleRole = (role: Role) => {
    setRoleFilter((prev) => {
      const next = new Set(prev)
      next.has(role) ? next.delete(role) : next.add(role)
      return next
    })
    setCurrentPage(1)
  }

  const clearFilters = () => {
    setStatusFilter(new Set())
    setRoleFilter(new Set())
    setCurrentPage(1)
  }

  const activeFilterCount = statusFilter.size + roleFilter.size

  // Memoized so filtering only recomputes when inputs actually change,
  // rather than on every render of the table (e.g. dropdown open/close).
  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const normalizedBarangay = barangayFilter.trim().toLowerCase()

    return users.filter((user) => {
      const haystack = `${user.name} ${user.id}`.toLowerCase()
      const matchesQuery = haystack.includes(normalizedQuery)
      const matchesBarangay = user.barangay.toLowerCase().includes(normalizedBarangay)
      const matchesStatus = statusFilter.size === 0 || statusFilter.has(user.status)
      const matchesRole = roleFilter.size === 0 || roleFilter.has(user.role)
      return matchesQuery && matchesBarangay && matchesStatus && matchesRole
    })
  }, [users, query, barangayFilter, statusFilter, roleFilter])

  // If filtering shrinks the result set and the current page no longer
  // exists, snap back to a valid page instead of showing a blank table.
  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize))
  const safePage = Math.min(currentPage, totalPages)

  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize
    return filteredUsers.slice(start, start + pageSize)
  }, [filteredUsers, safePage, pageSize])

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
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search users by name, email, or ID..."
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setCurrentPage(1)
              }}
              className="pl-9"
            />
          </div>
          <Input
            placeholder="Filter by barangay"
            value={barangayFilter}
            onChange={(e) => {
              setBarangayFilter(e.target.value)
              setCurrentPage(1)
            }}
            className="w-48"
          />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={<Button variant="outline" size="sm" className="gap-2 relative" />}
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

        <div className="w-full overflow-x-auto">
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow className="ui-label">
                <TableHead className="px-4 py-3">User</TableHead>
                <TableHead className="px-4 py-3">Barangay</TableHead>
                <TableHead className="px-4 py-3">Role</TableHead>
                <TableHead className="px-4 py-3 text-right">Points Balance</TableHead>
                <TableHead className="px-4 py-3">Status</TableHead>
                <TableHead className="px-4 py-3">Ban Duration</TableHead>
                <TableHead className="px-4 py-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedUsers.map((user) => {
                const status = statusConfig[user.status]
                const role = roleConfig[user.role]
                return (
                  <TableRow key={user.id}>
                    <TableCell className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={user.avatarUrl} alt={user.name} fallback={getInitials(user.name)} />
                        <div>
                          <div className="flex items-center gap-1 font-semibold">
                            {user.name}
                            {user.verified && <BadgeCheck className="h-3.5 w-3.5 text-blue-500" />}
                          </div>
                          <div className="text-xs text-muted-foreground">{user.id}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground whitespace-nowrap">{user.barangay}</TableCell>
                    <TableCell className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium whitespace-nowrap",
                          role.className
                        )}
                      >
                        {role.label}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right font-medium whitespace-nowrap">
                      {user.pointsBalance.toLocaleString()}
                    </TableCell>
                    <TableCell className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap",
                          status.className
                        )}
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-current" />
                        {status.label}
                      </span>
                    </TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground text-xs whitespace-nowrap">
                      {user.status === "banned" ? formatBanDuration(user.banExpires) : "—"}
                    </TableCell>
                    <TableCell className="px-4 py-3 text-right">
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
                  <TableCell colSpan={7} className="py-6 text-center text-muted-foreground ui-label">
                    No users match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {filteredUsers.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <p className="text-xs text-muted-foreground ui-label">
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filteredUsers.length)} of {filteredUsers.length} users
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