export type AuditActionType =
  | "create"
  | "update"
  | "delete"
  | "login"
  | "approval"
  | "export"
  | "access_denied"
  

export interface AuditLogEntry {
  id: string
  timestamp: string
  actor: {
    name: string
    role: string
  }
  actionType: AuditActionType
  action: string
  target: string
  ipAddress: string
}