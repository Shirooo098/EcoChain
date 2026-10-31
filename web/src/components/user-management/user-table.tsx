import React from "react"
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
import type { Role } from "@/types/auth"
import type { UserEntry, UserStatus } from "@/types/user"

export interface UserFilters {
  search: string
  barangay: string
  statuses: UserStatus[]
  roles: Role[]
}

export interface UserTableProps {
  users: UserEntry[]
  filters: UserFilters
  onFiltersChange: (filters: UserFilters) => void
  onRoleChange: (userId: string, role: Role) => void
  onBan: (userId: string, banReason: string, banExpiresIn?: number) => void
  onUnban: (userId: string) => void
  onRemove: (userId: string) => void
}

const statusConfig: Record<UserStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "text-success" },
  banned: { label: "Banned", className: "text-destructive" },
}

const roleConfig: Record<Role, { label: string; className: string }> = {
  admin: { label: "Admin", className: "bg-violet-500/10 text-violet-600 dark:text-violet-400" },
  moderator: { label: "Moderator", className: "bg-info/10 text-info" },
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
  filters,
  onFiltersChange,
  onRoleChange,
  onBan,
  onUnban,
  onRemove,
}) => {
  const toggle = <T,>(list: T[], value: T) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value]

  const toggleStatus = (status: UserStatus) =>
    onFiltersChange({ ...filters, statuses: toggle(filters.statuses, status) })

  const toggleRole = (role: Role) =>
    onFiltersChange({ ...filters, roles: toggle(filters.roles, role) })

  const clearFilters = () => onFiltersChange({ ...filters, statuses: [], roles: [] })

  const activeFilterCount = filters.statuses.length + filters.roles.length

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-52 flex-1">
            <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              aria-label="Search users"
              placeholder="Search users by name or ID..."
              maxLength={100}
              value={filters.search}
              onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
              className="pl-9"
            />
          </div>
          <Input
            aria-label="Filter by barangay"
            placeholder="Filter by barangay"
            maxLength={100}
            value={filters.barangay}
            onChange={(e) => onFiltersChange({ ...filters, barangay: e.target.value })}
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
                    checked={filters.statuses.includes(status)}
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
                    checked={filters.roles.includes(role)}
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
            {users.map((user) => {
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
                  <TableCell className="px-4 py-3 text-muted-foreground whitespace-nowrap">{user.barangay ?? "—"}</TableCell>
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
            {users.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-6 text-center text-muted-foreground ui-label">
                  No users match your filters. Check the spelling, or clear the filters.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        </div>
      </CardContent>
    </Card>
  )
}