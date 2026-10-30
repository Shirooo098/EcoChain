/**
 * Kiosk authentication: opaque deposit-pass capture and the manual SMS OTP
 * fallback. Session credentials remain memory-only and are never persisted.
 */

import {
  QR_RESERVATION_ENDPOINT,
  SEND_OTP_ENDPOINT,
  VERIFY_OTP_ENDPOINT,
} from "./config";

export interface QrParseResult {
  depositPass: string;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  return digits.length < 4 ? "••••" : `${digits.slice(0, 2)}••••••${digits.slice(-2)}`;
}

/**
 * The mobile app encodes JSON of the shape { "depositPass": "<opaque pass>" }.
 */
export function parseQrSessionPayload(raw: string): QrParseResult | null {
  const value = raw.trim();

  if (!value) return null;

  try {
    const parsed = JSON.parse(value) as { depositPass?: unknown };

    if (
      typeof parsed.depositPass === "string" &&
      parsed.depositPass.length > 0
    ) {
      return { depositPass: parsed.depositPass };
    }

    return null;
  } catch {
    // Opaque passes are base64url strings; reject URLs and session-token JSON.
    // Raw strings are deliberately rejected; only the QR JSON envelope is valid.
    return null;
  }
}

export interface SendPhoneOtpResult {
  ok: boolean;
  termsVersion?: string;
  message?: string;
  retryAfterSeconds?: number;
  retryAfterMinutes?: number;
}

export async function sendPhoneOtp(
  phoneNumber: string,
): Promise<SendPhoneOtpResult> {
  try {
    const response = await fetch(SEND_OTP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber }),
    });

    const body = (await response.json().catch(() => null)) as {
      termsVersion?: string;
      message?: string;
      retryAfterSeconds?: number;
      retryAfterMinutes?: number;
    } | null;

    if (response.ok && typeof body?.termsVersion === "string" && body.termsVersion)
      return { ok: true, termsVersion: body.termsVersion };
    const retry = body?.retryAfterSeconds ?? (body?.retryAfterMinutes ?? 0) * 60;

    return {
      ok: false,
      message: response.ok ? "Could not request a verification code. Please try again later."
        : body?.message ?? `OTP request failed (${response.status}).`,
      retryAfterSeconds: Number.isFinite(retry) && retry > 0 ? Math.ceil(retry) : undefined,
    };
  } catch {
    return {
      ok: false,
      message:
        "Cannot reach the EcoLekta server. Check the kiosk's connection.",
    };
  }
}

export async function verifyPhoneOtp(
  phoneNumber: string,
  code: string,
  termsAccepted = false,
  termsVersion = "",
): Promise<{ ok: boolean; token?: string; message?: string }> {
  try {
    const response = await fetch(VERIFY_OTP_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phoneNumber, code, termsAccepted, termsVersion }),
    });

    const body = (await response.json().catch(() => null)) as {
      reservationId?: string;
      detail?: string;
      message?: string;
    } | null;

    if (response.ok && body?.reservationId)
      return { ok: true, token: body.reservationId };

    return {
      ok: false,
      message: body?.detail ?? body?.message ?? "Incorrect or expired code.",
    };
  } catch {
    return {
      ok: false,
      message:
        "Cannot reach the EcoLekta server. Check the kiosk's connection.",
    };
  }
}

export async function createQrReservation(
  depositPass: string,
): Promise<{ ok: boolean; reservationId?: string; message?: string }> {
  try {
    const response = await fetch(QR_RESERVATION_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ depositPass }),
    });

    const body = (await response.json().catch(() => null)) as {
      reservationId?: string;
      detail?: string;
    } | null;

    return response.ok && body?.reservationId
      ? { ok: true, reservationId: body.reservationId }
      : {
          ok: false,
          message: body?.detail ?? "This QR code is expired or already used.",
        };
  } catch {
    return { ok: false, message: "Cannot reach the kiosk service." };
  }
}
