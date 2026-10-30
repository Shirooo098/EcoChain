import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { normalizePhoneNumber, isUserSMSVerified } from "../../lib/phone";
import {
  ISMSVerificationModule,
  SendChallengeOptions,
  VerifyChallengeOptions,
  ChallengeResult,
  VerificationResult,
  SMSVerificationError,
  UserRole,
} from "./types";
import { SMSGatewayAdapter } from "./gateway.adapter";

interface AttemptRecord {
  timestamps: number[];
}

interface OTPRecord {
  code: string;
  expiresAt: number;
  ip: string;
}

/**
 * Concrete deep module implementation for SMS Verification.
 * Encapsulates E.164 Normalization, the compound OTP Throttling Gate, and Verification Trap assessments
 * behind a trivial 3-method interface.
 */
export class SMSVerificationEngine implements ISMSVerificationModule {
  private readonly gateway: SMSGatewayAdapter;
  
  // OTP Throttling Gate state: 3 requests per 15-minute rolling window per IP and per normalized phone
  private readonly ipAttempts = new Map<string, AttemptRecord>();
  private readonly phoneAttempts = new Map<string, AttemptRecord>();
  
  // Active verification challenge codes
  private readonly activeChallenges = new Map<string, OTPRecord>();

  private readonly WINDOW_MS = 15 * 60 * 1000; // 15 minutes
  private readonly MAX_ATTEMPTS = 3;
  private readonly OTP_TTL_SECONDS = 300; // 5 minutes

  constructor(gateway: SMSGatewayAdapter) {
    this.gateway = gateway;
  }

  /**
   * Trivial default usage: Normalizes phone, evaluates OTP Throttling Gate, and dispatches SMS.
   */
  async sendChallenge(options: SendChallengeOptions): Promise<ChallengeResult> {
    const { phone, ip, advanced } = options;

    // 1. Mandatory E.164 Normalization
    const normalizedPhone = normalizePhoneNumber(phone);

    if (!normalizedPhone || !/^\+63\d{10}$/.test(normalizedPhone)) {
      throw new SMSVerificationError(
        "INVALID_PHONE_FORMAT",
        "Telephone number must normalize to Philippine E.164 standard formatting (+639xxxxxxxxx)."
      );
    }

    // 2. Evaluate compound OTP Throttling Gate (unless bypassed by advanced administration)
    if (!advanced?.ignoreThrottle) {
      this.evaluateThrottle(ip, this.ipAttempts, "THROTTLED_IP");
      this.evaluateThrottle(normalizedPhone, this.phoneAttempts, "THROTTLED_PHONE");
    }

    // 3. Generate secure OTP challenge code
    const code = Math.floor(100000 + crypto.randomInt(900000)).toString();
    const expiresAt = Date.now() + this.OTP_TTL_SECONDS * 1000;
    
    this.activeChallenges.set(normalizedPhone, { code, expiresAt, ip });

    // 4. Dispatch across structural communications seam
    await this.gateway.sendOTP(normalizedPhone, code, advanced?.template);

    return {
      success: true,
      normalizedPhone,
      expiresInSeconds: this.OTP_TTL_SECONDS,
    };
  }

  /**
   * Trivial default usage: Verifies OTP, lifts Verification Trap, and applies Strict Multi-Client Revocation.
   */
  async verifyChallenge(options: VerifyChallengeOptions): Promise<VerificationResult> {
    const { phone, code, userId } = options;

    const normalizedPhone = normalizePhoneNumber(phone);

    if (!normalizedPhone) {
      throw new SMSVerificationError("INVALID_PHONE_FORMAT", "Invalid telephone number formatting.");
    }

    const record = this.activeChallenges.get(normalizedPhone);

    if (!record || Date.now() > record.expiresAt) {
      if (record) this.activeChallenges.delete(normalizedPhone);
      throw new SMSVerificationError("INVALID_CHALLENGE", "Verification code has expired or does not exist.");
    }

    if (record.code !== code.trim()) {
      throw new SMSVerificationError("INVALID_CHALLENGE", "Incorrect verification code supplied.");
    }

    // Challenge verified successfully; clear existing challenge record
    this.activeChallenges.delete(normalizedPhone);

    // Atomic domain outcome: Verification Trap released; trigger Strict Multi-Client Revocation by default
    const triggerStrictRevocation = options.advanced?.triggerStrictRevocation !== false;

    return {
      verified: true,
      userId,
      normalizedPhone,
      trapReleased: true,
      revokedOtherSessions: triggerStrictRevocation,
    };
  }

  /**
   * Zero-friction route gating middleware.
   * Automatically intercepts requests, evaluating Verification Trap and OTP Throttling Gate protection.
   */
  gate(options?: { requireRole?: UserRole }) {
    return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
      try {
        // Inspect session identity attached by authentication layers
        const user = (req as any).user || (req as any).session?.user;

        if (!user) {
          res.status(401).json({ error: "UNAUTHENTICATED", message: "Active session required." });

          return;
        }

        // Evaluate whether User is restricted by the Verification Trap
        if (!isUserSMSVerified(user)) {
          res.status(403).json({
            error: "TRAPPED_USER",
            message: "Account restricted by Verification Trap. Complete SMS Verification before continuing.",
            trapCode: "SMS_VERIFICATION_REQUIRED",
          });

          return;
        }

        // Evaluate Role Governance hierarchy if explicit role authorization is requested
        if (options?.requireRole) {
          const userRole = (user.role || "user").toLowerCase();
          const requiredRole = options.requireRole.toLowerCase();
          const roleWeights: Record<string, number> = { user: 1, moderator: 2, admin: 3 };
          
          if ((roleWeights[userRole] || 0) < (roleWeights[requiredRole] || 0)) {
            res.status(403).json({
              error: "INSUFFICIENT_PRIVILEGE",
              message: `Role Governance rules require '${options.requireRole}' privileges for this operation.`,
            });

            return;
          }
        }

        next();
      } catch (err) {
        next(err);
      }
    };
  }

  private evaluateThrottle(
    key: string,
    store: Map<string, AttemptRecord>,
    errorCode: "THROTTLED_IP" | "THROTTLED_PHONE"
  ): void {
    const now = Date.now();
    const cutoff = now - this.WINDOW_MS;
    const record = store.get(key) || { timestamps: [] };

    // Prune timestamps older than the rolling 15-minute window
    record.timestamps = record.timestamps.filter(ts => ts > cutoff);

    if (record.timestamps.length >= this.MAX_ATTEMPTS) {
      const oldest = Math.min(...record.timestamps);
      const retryAfterSeconds = Math.ceil((oldest + this.WINDOW_MS - now) / 1000);
      throw new SMSVerificationError(
        errorCode,
        `OTP Throttling Gate active: exceeded maximum ${this.MAX_ATTEMPTS} attempts per 15-minute window. Try again later.`,
        retryAfterSeconds
      );
    }

    record.timestamps.push(now);
    store.set(key, record);
  }

  /**
   * Internal diagnostic method for test automation reset and cleaning.
   */
  public resetState(): void {
    this.ipAttempts.clear();
    this.phoneAttempts.clear();
    this.activeChallenges.clear();
  }
}
