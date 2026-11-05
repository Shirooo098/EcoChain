import type { User } from "@/types/auth";

export const CURRENT_TERMS_VERSION = "2026-01";

export type RequiredProfileField =
  | "name"
  | "username"
  | "email"
  | "barangay"
  | "city"
  | "stateOrProvince"
  | "zipCode"
  | "termsAcceptedAt"
  | "termsVersion";

const requiredFields: RequiredProfileField[] = [
  "name", "username", "email", "barangay", "city",
  "stateOrProvince", "zipCode", "termsAcceptedAt", "termsVersion",
];

export function isValidProfileField(field: RequiredProfileField, value: unknown): boolean {
  if (field === "termsAcceptedAt") return value != null;

  if (field === "termsVersion") return value === CURRENT_TERMS_VERSION;

  if (typeof value !== "string") return false;
  const trimmed = value.trim();

  if (field === "username") return /^[a-z0-9_]{3,30}$/.test(trimmed);

  if (field === "email") return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) && !trimmed.endsWith("@phone.ecochain.internal");

  if (field === "zipCode") return /^\d{4}$/.test(trimmed);

  return trimmed.length > 0;
}

export function getMissingProfileFields(profile: Partial<User> | null | undefined): RequiredProfileField[] {
  return requiredFields.filter((field) => !isValidProfileField(field, profile?.[field]));
}

export function isProfileComplete(profile: Partial<User> | null | undefined): boolean {
  return getMissingProfileFields(profile).length === 0;
}
