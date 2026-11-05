import React from "react"
import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import type { AuditActionType, AuditActorRole } from "@/types/audit"

export interface AuditLogToolbarProps {
  query: string
  onQueryChange: (value: string) => void
  actionTypes: AuditActionType[]
  selectedActionType?: AuditActionType
  onActionTypeChange: (type?: AuditActionType) => void
  roles: AuditActorRole[]
  selectedRole?: AuditActorRole
  onRoleChange: (role?: AuditActorRole) => void
}

const ACTION_TYPE_LABELS: Record<AuditActionType, string> = {
  update: "Update",
  delete: "Delete",
  kiosk_quarantine: "Kiosk quarantine",
}

export const AuditLogToolbar: React.FC<AuditLogToolbarProps> = ({
  query,
  onQueryChange,
  actionTypes,
  selectedActionType,
  onActionTypeChange,
  roles,
  selectedRole,
  onRoleChange,
}) => {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          aria-label="Search audit log"
          placeholder="Search by user, action, or target..."
          maxLength={100}
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          className="pl-9"
        />
      </div>

      <label className="flex items-center gap-2 text-sm">
        <span className="sr-only">Action type</span>
        <select aria-label="Action type" value={selectedActionType ?? ""} onChange={(e) => onActionTypeChange((e.target.value || undefined) as AuditActionType | undefined)} className="h-9 rounded-md border border-field bg-background px-3 text-sm">
          <option value="">All action types</option>
          {actionTypes.map((type) => <option key={type} value={type}>{ACTION_TYPE_LABELS[type]}</option>)}
        </select>
      </label>
      <label className="flex items-center gap-2 text-sm">
        <span className="sr-only">Actor role</span>
        <select aria-label="Actor role" value={selectedRole ?? ""} onChange={(e) => onRoleChange((e.target.value || undefined) as AuditActorRole | undefined)} className="h-9 rounded-md border border-field bg-background px-3 text-sm">
          <option value="">All roles</option>
          {roles.map((role) => <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>)}
        </select>
      </label>
    </div>
  )
}
