<<<<<<< HEAD
export type Role = "user" | "moderator" | "admin" | "superuser";
=======
export type Role = "user" | "moderator" | "admin";
>>>>>>> origin/feature/mobile

export interface User {
  id: string;
  email: string;
  name: string;
  role?: Role;
<<<<<<< HEAD
  emailVerified?: boolean;
  phoneNumber?: string;
  phoneNumberVerified?: boolean;
  image?: string | null;
  createdAt?: string | Date;
  updatedAt?: string | Date;
=======

  emailVerified?: boolean;
  phoneNumber?: string;
  phoneNumberVerified?: boolean;

  image?: string | null;
  isVerified?: boolean;

  username?: string;

  block?: string | null;
  lot?: string | null;
  houseNo?: string | null;
  street?: string | null;
  barangay?: string | null;
  city?: string | null;
  stateOrProvince?: string | null;
  zipCode?: string | null;
}

export interface UserAddress {
  block?: string;
  lot?: string;
  street?: string;
  barangay?: string;
  stateOrProvince?: string;
  city?: string;
  zipCode?: string;
>>>>>>> origin/feature/mobile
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
