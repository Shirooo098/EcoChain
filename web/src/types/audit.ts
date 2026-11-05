export type AuditActionType =
  | "update"
  | "delete"
  | "kiosk_quarantine"

export type AuditActorRole = "admin" | "moderator"
  

export interface AuditLogEntry {
  id: string
  timestamp: string
  actor: {
    name: string
    role: AuditActorRole
  }
  actionType: string
  action: string
  target: string
  ipAddress: string | null
}
