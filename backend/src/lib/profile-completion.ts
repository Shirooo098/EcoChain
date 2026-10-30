export const CURRENT_TERMS_VERSION = "2026-01";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME = /^[a-z0-9_]{3,30}$/;
const ZIP = /^\d{4}$/;

const present = (value: unknown) =>
  typeof value === "string" && value.trim().length > 0;

const validEmail = (value: unknown) =>
  present(value) &&
  EMAIL.test(String(value).trim()) &&
  !String(value).trim().toLowerCase().endsWith("@phone.ecochain.internal");

export function getProfileMissing(candidate: any): string[] {
  const missing: string[] = [];

  if (!validEmail(candidate?.email)) missing.push("email");

  if (!USERNAME.test(String(candidate?.username ?? "").trim())) missing.push("username");

  if (!present(candidate?.name)) missing.push("name");

  if (!present(candidate?.barangay)) missing.push("barangay");

  if (!present(candidate?.city)) missing.push("city");

  if (!present(candidate?.stateOrProvince)) missing.push("stateOrProvince");

  if (!ZIP.test(String(candidate?.zipCode ?? "").trim())) missing.push("zipCode");

  if (!candidate?.termsAcceptedAt || candidate?.termsVersion !== CURRENT_TERMS_VERSION) {
    missing.push("terms");
  }

  return missing;
}

export function isProfileComplete(candidate: any): boolean {
  return getProfileMissing(candidate).length === 0;
}
