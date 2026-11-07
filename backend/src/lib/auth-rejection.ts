import { APIError } from "better-auth/api";
import type { MobileAccessState } from "./mobile-access";

const AUTH_REJECTIONS = {
  ACCOUNT_ALREADY_COMPLETE:
    "An account already exists for this phone number. Log in or reset your password.",
  REGISTRATION_UNAVAILABLE:
    "We couldn't continue registration for this phone number. Contact support for help.",
  RECENT_PHONE_PROOF_REQUIRED: "Verify your phone number again to continue.",
  PUBLIC_REGISTRATION_DISABLED: "Public registration is disabled.",
  AUTH_CLIENT_REQUIRED: "This sign-in request came from an unrecognized client.",
  WEB_REGISTRATION_FORBIDDEN: "Register using the EcoLekta mobile app.",
  GOVERNANCE_ROLE_REQUIRED: "The web portal is reserved for moderators and admins.",
  MOBILE_USER_REQUIRED: "This app is for user accounts only.",
} as const;

export type AuthRejectionCode = keyof typeof AUTH_REJECTIONS;

// Better Auth only serializes APIError. A plain Error from a hook reaches clients as an empty 500.
export function authRejection(code: AuthRejectionCode): APIError {
  return new APIError("FORBIDDEN", { code, message: AUTH_REJECTIONS[code] });
}

// Only a complete account is named, so role and ban states stay undisclosed.
export function registrationRejection(state: MobileAccessState): APIError {
  return authRejection(
    state === "FULL_ACCESS" ? "ACCOUNT_ALREADY_COMPLETE" : "REGISTRATION_UNAVAILABLE",
  );
}
