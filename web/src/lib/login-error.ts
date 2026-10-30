export const NETWORK_ERROR = "Can't reach the server. Check your connection and try again."
export const ACCESS_DENIED = "Access denied. The web portal is reserved for Moderators and Admins."
export const RATE_LIMITED = "Too many sign-in attempts. Wait a minute and try again."
export const UNKNOWN_ERROR = "Something went wrong while signing in. Try again."
export const INVALID_CREDENTIALS = "Invalid email or password."

// Accepts a thrown error or a better-auth `{ error }` result.
export function getLoginErrorMessage(err: any): string {
  // NaN when no status is present, so the numeric checks below are all false
  const status = Number(err?.status ?? err?.response?.status ?? err?.error?.status ?? NaN)
  const msg = String(err?.message ?? err?.error?.message ?? "").toLowerCase()

  if (status === 403 || msg.includes("role") || msg.includes("forbidden") || msg.includes("gating")) {
    return ACCESS_DENIED
  }

  // fetch rejects with TypeError when the server is unreachable; 5xx means the server failed, not the password
  if (err instanceof TypeError || status === 0 || status >= 500) {
    return NETWORK_ERROR
  }

  if (status === 429) return RATE_LIMITED

  // only an auth response with a 4xx status means the credentials were rejected
  if (status >= 400) return INVALID_CREDENTIALS

  return UNKNOWN_ERROR
}
