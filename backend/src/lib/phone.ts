/**
 * Telephone Number Utility & E.164 Normalizer
 * Enforces canonical E.164 international formatting (defaulting to Philippines +63)
 * across all mobile and web authentication inputs.
 */

/**
 * Normalizes a raw input string into canonical E.164 telephone syntax.
 * Examples (with default Country +63):
 *  - "09171234567"   -> "+639171234567"
 *  - "9171234567"    -> "+639171234567"
 *  - "639171234567"  -> "+639171234567"
 *  - "+639171234567" -> "+639171234567"
 *
 * @param input Raw phone number string from web or mobile request
 * @param defaultCountryCode Default international dialing prefix (defaults to +63)
 * @returns Normalized E.164 string or null if unparseable/invalid length
 */
export function normalizePhoneNumber(input: string, defaultCountryCode = "+63"): string | null {
  if (!input || typeof input !== "string") {
    return null;
  }

  // Remove all non-numeric characters and non-leading '+'
  let cleaned = input.replace(/[^\d+]/g, "").trim();

  // If already starts with '+', verify length (E.164 generally requires 8 to 15 digits total)
  if (cleaned.startsWith("+")) {
    const digitsOnly = cleaned.slice(1);

    if (digitsOnly.length >= 8 && digitsOnly.length <= 15 && /^\d+$/.test(digitsOnly)) {
      return cleaned;
    }

    return null;
  }

  // Philippines / standard leading '0' conversion (e.g., 09171234567 -> +639171234567)
  if (cleaned.startsWith("0") && cleaned.length === 11) {
    return `${defaultCountryCode}${cleaned.slice(1)}`;
  }

  // Philippines 10-digit without leading zero (e.g., 9171234567 -> +639171234567)
  if (cleaned.length === 10 && cleaned.startsWith("9")) {
    return `${defaultCountryCode}${cleaned}`;
  }

  // Country code provided without '+' prefix (e.g., 639171234567 -> +639171234567)
  if (cleaned.startsWith("63") && cleaned.length === 12) {
    return `+${cleaned}`;
  }

  return null;
}

/**
 * Validates whether a given string corresponds strictly to canonical E.164 syntax.
 */
export function validateE164(phone: string): boolean {
  if (!phone || typeof phone !== "string") return false;
  // Standard E.164 regex: '+' followed by 1 to 3 digit country code and up to 14 subscriber digits (max 15 digits total)
  const e164Regex = /^\+[1-9]\d{7,14}$/;

  return e164Regex.test(phone);
}

/**
 * Resolves whether a user object has an assigned telephone number and completed SMS verification.
 * Eliminates ad-hoc type coercion across routing and middleware layers.
 */
export function isUserSMSVerified(user?: any): boolean {
  if (!user || !user.phoneNumber) return false;

  return user.phoneNumberVerified === true || user.phoneNumberVerified === "true";
}

