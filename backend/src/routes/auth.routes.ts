import { Router, Request, Response, NextFunction } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../lib/auth";
import { requireAuth } from "../middleware/auth.middleware";
import { normalizePhoneNumber, isUserSMSVerified } from "../lib/phone";
import { otpThrottlingGate } from "../middleware/otp-throttling-gate.middleware";

export const authRouter = Router();

/**
 * Interceptor Middleware: E.164 Telephone Number Normalization
 * Automatically intercepts requests from Web & Mobile client applications,
 * converting local input variations (e.g. 09171234567) into canonical E.164 standard (+639171234567)
 * prior to evaluating database queries or dispatching SMS OTPs via Semaphore.
 */
authRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.body && typeof req.body === "object" && req.body.phoneNumber && typeof req.body.phoneNumber === "string") {
    const normalized = normalizePhoneNumber(req.body.phoneNumber);
    if (normalized) {
      req.body.phoneNumber = normalized;
    }
  }
  next();
});

/**
 * Security Middleware: OTP Throttling Gate
 * Protects Semaphore SMS billing and prevents brute-force floods by restricting
 * SMS OTP dispatches to a maximum of 3 requests per 15-minute window.
 */
authRouter.use(otpThrottlingGate);

/**
 * Mobile Development Compatibility Middleware:
 * Better-Auth performs strict CSRF Origin verification intended for cookie-based web apps.
 * React Native / Expo running over local Wi-Fi LAN attaches an Origin header (e.g. http://192.168.x.x:8081)
 * which triggers 403 INVALID_ORIGIN rejections on mobile Bearer token requests.
 */
authRouter.use((req: Request, res: Response, next: NextFunction) => {
  const orig = req.headers.origin;
  if (
    !orig ||
    orig.startsWith("http://192.168.") ||
    orig.startsWith("http://10.") ||
    orig.startsWith("http://localhost:808") ||
    orig.startsWith("exp://") ||
    orig.startsWith("ecochain://")
  ) {
    req.headers.origin = "http://localhost:5173";
  }
  next();
});

/**
 * Mount Better-Auth Node Handler


 * Automatically handles all Better-Auth endpoints for Web and Mobile:
 * - OAuth Sign-In (Google): /api/auth/sign-in/social?provider=google
 * - Send SMS OTP: /api/auth/phone-number/send-otp
 * - Verify SMS OTP: /api/auth/phone-number/verify
 * - Sign In via Phone/OTP: /api/auth/sign-in/phone-number
 * - Sign Out, Session Check, Admin Role operations, etc.
 */
authRouter.all("/*", toNodeHandler(auth));

/**
 * Helper Endpoint: Current User Status & SMS Verification Info
 * Can be called by Mobile or Web apps to verify authentication and SMS verification gate status.
 */
authRouter.get("/status/me", requireAuth, (req: Request, res: Response) => {
  res.json({
    authenticated: true,
    user: req.user,
    smsVerified: isUserSMSVerified(req.user),
    role: req.user?.role || "user",
  });
});
