import type { Role } from "@/types/auth.ts"

export type UserStatus = "active" | "banned"

export interface UserEntry {
  id: string
  name: string
  avatarUrl?: string
  verified: boolean
  barangay: string | null
  pointsBalance: number
  status: UserStatus
  role: Role
  banReason?: string | null
  banExpires?: string | null
}