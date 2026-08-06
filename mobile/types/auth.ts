export type Role = "user" | "moderator" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role?: Role;
  emailVerified?: boolean;
  phoneNumber?: string;
  phoneNumberVerified?: boolean;
  image?: string | null;
  isVerified?: boolean;
  address?: UserAddress;
}

export interface UserAddress {
  block?: string;
  lot?: string;
  street?: string;
  barangay?: string;
  stateOrProvince?: string;
  city?: string;
  zipCode?: string;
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
