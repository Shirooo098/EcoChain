import { Request, Response, NextFunction } from "express";

/**
 * Representing canonical domain entities defined in Role Governance and Multi-Client Authentication.
 */
export type UserRole = "user" | "moderator" | "admin";

export interface AuthContext {
  userId: string;
  role: UserRole;
  phone?: string;
  isVerified: boolean;
  sessionId?: string;
}

/**
 * Standardized error modes returned or thrown by the SMS Verification Module.
 */
export type VerificationErrorMode =
  | "INVALID_PHONE_FORMAT"     // Failed E.164 Normalization
  | "THROTTLED_IP"             // Exceeded 3 requests per 15-minute window per IP
  | "THROTTLED_PHONE"          // Exceeded 3 requests per 15-minute window per phone
  | "TRAPPED_USER"             // User restricted by Verification Trap
  | "INVALID_CHALLENGE"        // Expired or mismatched OTP code
  | "GATEWAY_UNAVAILABLE";     // Upstream SMS Gateway (Semaphore) fault

export class SMSVerificationError extends Error {
  constructor(
    public readonly mode: VerificationErrorMode,
    message: string,
    public readonly retryAfterSeconds?: number
  ) {
    super(message);
    this.name = "SMSVerificationError";
  }
}

export interface SendChallengeOptions {
  phone: string;
  ip: string;
  advanced?: {
    template?: string;
    ignoreThrottle?: boolean;
  };
}

export interface VerifyChallengeOptions {
  phone: string;
  code: string;
  ip: string;
  userId?: string;
  advanced?: {
    triggerStrictRevocation?: boolean;
  };
}

export interface ChallengeResult {
  success: boolean;
  normalizedPhone: string;
  expiresInSeconds: number;
}

export interface VerificationResult {
  verified: boolean;
  userId?: string;
  normalizedPhone: string;
  trapReleased: boolean;
  revokedOtherSessions: boolean;
}

/**
 * Deep Architectural Interface for SMS Verification.
 * Optimised for the common case: 1 line to send, 1 line to verify, 1 line to gate routes.
 */
export interface ISMSVerificationModule {
  /**
   * Trivial default usage: Normalizes phone, evaluates OTP Throttling Gate, and dispatches SMS.
   * @throws {SMSVerificationError} on throttling or invalid E.164 formatting.
   */
  sendChallenge(options: SendChallengeOptions): Promise<ChallengeResult>;

  /**
   * Trivial default usage: Verifies OTP, lifts Verification Trap, and applies Strict Multi-Client Revocation.
   * @throws {SMSVerificationError} on code mismatch or trap violations.
   */
  verifyChallenge(options: VerifyChallengeOptions): Promise<VerificationResult>;

  /**
   * Zero-friction route gating middleware.
   * Automatically intercepts requests, evaluates Verification Trap and OTP Throttling Gate.
   */
  gate(options?: { requireRole?: UserRole }): (req: Request, res: Response, next: NextFunction) => Promise<void>;
}
