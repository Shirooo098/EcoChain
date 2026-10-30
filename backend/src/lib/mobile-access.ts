import { isUserSMSVerified } from "./phone";
import { getProfileMissing } from "./profile-completion";

export type MobileAccessState =
  | "FULL_ACCESS"
  | "REGISTRATION_REQUIRED"
  | "PHONE_VERIFICATION_REQUIRED"
  | "ACCOUNT_RESTRICTED"
  | "ROLE_NOT_ALLOWED";

export type MobileAccess = {
  state: MobileAccessState;
  missing?: string[];
  nextStep?: "phone" | "credentials" | "address";
};

export function getMobileProfileMissing(candidate: any, hasCredential: boolean): string[] {
  return [
    ...(hasCredential ? [] : ["credentials"]),
    ...getProfileMissing(candidate),
  ];
}

export function evaluateMobileAccess(candidate: any, hasCredential: boolean): MobileAccess {
  // Never reveal role, ban, or profile details before phone verification.
  if (!isUserSMSVerified(candidate)) return { state: "PHONE_VERIFICATION_REQUIRED" };

  if (candidate?.role !== "user") return { state: "ROLE_NOT_ALLOWED" };
  const banExpires = candidate?.banExpires ? new Date(candidate.banExpires).getTime() : 0;

  if (candidate?.banned === true && (!banExpires || banExpires > Date.now())) {
    return { state: "ACCOUNT_RESTRICTED" };
  }

  const missing = getMobileProfileMissing(candidate, hasCredential);

  if (missing.length) {
    const credentialsMissing = missing.includes("credentials") || missing.includes("email") || missing.includes("username") || missing.includes("name");

    return {
      state: "REGISTRATION_REQUIRED",
      missing,
      nextStep: credentialsMissing ? "credentials" : "address",
    };
  }

  return { state: "FULL_ACCESS" };
}
