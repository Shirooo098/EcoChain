import { createHash, randomBytes } from "crypto";

export interface DepositPassClaims {
  sub: string;
  kioskId: string;
  nonce: string;
  exp: number;
}

export function issueDepositPass(
  userId: string,
  kioskId: string,
  ttlSeconds = 300,
): string {
  void userId;
  void kioskId;
  void ttlSeconds;

  // Opaque until server-side persistence is available; never put identity or
  // authorization claims in a QR value that the kiosk can replay.
  return randomBytes(32).toString("base64url");
}

export const hashDepositPass = (token: string): string =>
  createHash("sha256").update(token).digest("hex");

export function verifyDepositPass(
  token: string,
  kioskId?: string,
): DepositPassClaims | null {
  void token;
  void kioskId;

  // TODO: persist a hashed pass with owner, kiosk, expiry, and single-use state
  // before accepting it for a submission.
  return null;
}
