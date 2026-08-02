export type Role = "user" | "moderator" | "admin"

export interface User {
  id: string
  email: string
  name: string
  role: Role
  emailVerified: boolean
  phoneNumberVerified?: boolean
  createdAt?: string
  updatedAt?: string
}

export interface Session {
  id: string
  userId: string
  expiresAt: string
  token?: string
}

export interface AuthState {
  user: User | null
  session: Session | null
  isLoading: boolean
  isAuthenticated: boolean
}
