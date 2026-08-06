export type UserRole = "user" | "admin" | "moderator"
export type UserStatus = "active" | "banned"

export interface UserEntry {
  id: string
  name: string
  avatarUrl?: string
  verified: boolean
  barangay: string
  pointsBalance: number
  status: UserStatus
  role: UserRole
}