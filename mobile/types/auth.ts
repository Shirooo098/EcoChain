export type Role = "user" | "moderator" | "admin" | "superuser";

export interface User {
  id: string;
  email: string;
  name: string;
  role?: Role;
  emailVerified?: boolean;
  phoneNumber?: string;
  phoneNumberVerified?: boolean;
  image?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface Session {
  id: string;
  userId: string;
  token?: string;
  expiresAt: string | Date;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}
