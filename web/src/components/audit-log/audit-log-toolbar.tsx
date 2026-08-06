import React from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuCheckboxItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu"
import { Search, Download, Filter } from "lucide-react"
import type { AuditActionType } from "@/types/audit" // adjust path to wherever audit.ts actually lives

export interface AuditLogToolbarProps {
  query: string
  onQueryChange: (value: string) => void
  actionTypes: AuditActionType[]
  selectedActionTypes: AuditActionType[]
  onActionTypesChange: (types: AuditActionType[]) => void
  roles: string[]
  selectedRoles: string[]
  onRolesChange: (roles: string[]) => void
  onExportClick?: () => void
}

const ACTION_TYPE_LABELS: Record<AuditActionType, string> = {
  create: "Create",
  update: "Update",
  delete: "Delete",
  login: "Login",
  approval: "Approval",
  export: "Export",
  access_denied: "Access Denied",
}

export const AuditLogToolbar: React.FC<AuditLogToolbarProps> = ({
  query,
  onQueryChange,
  actionTypes,
  selectedActionTypes,
  onActionTypesChange,
  roles,
  selectedRoles,
  onRolesChange,
  onExportClick,
}) => {
  const activeFilterCount = selectedActionTypes.length + selectedRoles.length

  const toggleActionType = (type: AuditActionType) => {
    onActionTypesChange(
      selectedActionTypes.includes(type)
        ? selectedActionTypes.filter((t) => t !== type)
        : [...selectedActionTypes, type]
    )
  }

  const toggleRole = (role: string) => {
    onRolesChange(
      selectedRoles.includes(role)
        ? selectedRoles.filter((r) => r !== role)
        : [...selectedRoles, role]
    )
  }

  const clearFilters = () => {
    onActionTypesChange([])
    onRolesChange([])
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by user, action, or target..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger render={<Button variant="outline" size="sm" className="gap-2" />}>
          <Filter className="h-4 w-4" />
          Filter
          {activeFilterCount > 0 && (
            <Badge variant="secondary" className="ml-1 h-5 px-1.5">
              {activeFilterCount}
            </Badge>
          )}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuGroup>
            <DropdownMenuLabel className="ui-label">Action Type</DropdownMenuLabel>
          </DropdownMenuGroup>
          {actionTypes.map((type) => (
            <DropdownMenuCheckboxItem
              key={type}
              checked={selectedActionTypes.includes(type)}
              onCheckedChange={() => toggleActionType(type)}
              onSelect={(e) => e.preventDefault()}
            >
              {ACTION_TYPE_LABELS[type]}
            </DropdownMenuCheckboxItem>
          ))}

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuLabel className="ui-label">Actor Role</DropdownMenuLabel>
          </DropdownMenuGroup>
          {roles.map((role) => (
            <DropdownMenuCheckboxItem
              key={role}
              checked={selectedRoles.includes(role)}
              onCheckedChange={() => toggleRole(role)}
              onSelect={(e) => e.preventDefault()}
            >
              {role.charAt(0).toUpperCase() + role.slice(1)}
            </DropdownMenuCheckboxItem>
          ))}

          {activeFilterCount > 0 && (
            <>
              <DropdownMenuSeparator />
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-center text-muted-foreground"
                onClick={clearFilters}
              >
                Clear filters
              </Button>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Button variant="outline" size="sm" onClick={onExportClick} className="gap-2">
        <Download className="h-4 w-4" />
        Export
      </Button>
    </div>
  )
}