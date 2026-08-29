export type Role = "user" | "moderator" | "admin";

export interface User {
  id: string;
  email: string;
  name: string;
  role?: Role;

  emailVerified?: boolean;
  phoneNumber?: string;
  phoneNumberVerified?: boolean;
  profileCompleted?: boolean;
  termsAcceptedAt?: string | Date | null;
  termsVersion?: string | null;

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

export type MobileAccessState =
  | "FULL_ACCESS"
  | "REGISTRATION_REQUIRED"
  | "PHONE_VERIFICATION_REQUIRED"
  | "ACCOUNT_RESTRICTED"
  | "ROLE_NOT_ALLOWED";

export interface MobileAccess {
  state: MobileAccessState;
  missing?: string[];
  nextStep?: "phone" | "credentials" | "address";
}
