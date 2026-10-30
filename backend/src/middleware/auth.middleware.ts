import { Request, Response, NextFunction } from "express";
import { auth } from "../lib/auth";
import { isUserSMSVerified, normalizePhoneNumber } from "../lib/phone";
import { db } from "../lib/db";
import { account } from "../lib/schema";
import { and, eq } from "drizzle-orm";
import { evaluateMobileAccess } from "../lib/mobile-access";

// Extend Express Request interface to carry Better-Auth session and user objects
declare global {
  namespace Express {
    interface Request {
      user?: any;
      session?: any;
    }
  }
}

/**
 * Middleware: requireAuth
 * Resolves authentication from either:
 * 1. HTTP Cookies (Web application standard)
 * 2. `Authorization: Bearer <token>` Header (Mobile application standard via bearer plugin)
 */
export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const sessionData = await auth.api.getSession({
      headers: req.headers as Headers | unknown as Record<string, string>,
    });

    if (!sessionData || !sessionData.user) {
      res.status(401).json({
        error: "Unauthorized",
        message: "Authentication required via Cookie or Bearer Token.",
      });

      return;
    }

    const banExpires = sessionData.user.banExpires
      ? new Date(sessionData.user.banExpires).getTime()
      : 0;

    if (sessionData.user.banned === true && (!banExpires || banExpires > Date.now())) {
      res.status(403).json({
        error: "Account Banned",
        code: "ACCOUNT_RESTRICTED",
        message: "This account is not permitted to access EcoLekta.",
      });

      return;
    }

    req.user = sessionData.user;
    req.session = sessionData.session;
    next();
  } catch (error) {
    console.error("Error verifying authentication session:", error);
    res
      .status(500)
      .json({ error: "Internal Server Error during session verification." });
  }
};

/**
 * Middleware: requireVerifiedSMS
 * Enforces the core domain rule: Do not allow users to access core system functionality
 * or operate as a logged-in user before verifying their unique phone number via SMS OTP.
 * Must be chained after `requireAuth`.
 */
export const requireVerifiedSMS = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  if (!req.user) {
    res
      .status(401)
      .json({ error: "Unauthorized", message: "User session required." });

    return;
  }

  if (!isUserSMSVerified(req.user)) {
    res.status(403).json({
      error: "Phone Verification Required",
      message:
        "You must register a unique telephone number and complete SMS OTP verification before logging in or accessing this resource.",
      code: "PHONE_VERIFICATION_REQUIRED",
    });

    return;
  }

  next();
};

/**
 * Middleware: requireMobileUser (Strict Platform-Role Gating)
 * Exclusively confines mobile client applications (authenticating via stateless Bearer tokens)
 * to normal Users. Rejects requests without Bearer tokens or non-user roles with 403 Forbidden.
 */
export const requireMobileUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  if (!req.user) {
    res.status(401).json({
      error: "Unauthorized",
      message: "Authentication required via stateless Bearer token.",
    });

    return;
  }

  const authHeader =
    req.headers["authorization"] || req.headers["Authorization"];

  const cookieHeader = req.headers.cookie;

  if (authHeader && cookieHeader) {
    res.status(403).json({
      error: "Forbidden",
      message: "Use exactly one authentication transport.",
    });

    return;
  }

  if (
    !authHeader ||
    typeof authHeader !== "string" ||
    !authHeader.toLowerCase().startsWith("bearer ")
  ) {
    res.status(403).json({
      error: "Forbidden",
      message:
        "Strict Platform-Role Gating: Consumer mobile operations require authentication via stateless Bearer tokens.",
    });

    return;
  }

  try {
    const [credential] = await db
      .select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, req.user.id), eq(account.providerId, "credential")))
      .limit(1);

    const access = evaluateMobileAccess(req.user, Boolean(credential));

    if (access.state !== "FULL_ACCESS") {
      res.status(403).json({ error: "Forbidden", code: access.state, ...access });

      return;
    }

    next();
  } catch (error) {
    next(error);
  }
};

export const requireWebGovernance = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  const authHeader = req.headers.authorization || req.headers.Authorization;

  if (authHeader) {
    res.status(403).json({
      error: "Forbidden",
      message: "Governance requires a session cookie.",
    });

    return;
  }

  if (!req.headers.cookie) {
    res.status(401).json({ error: "Unauthorized" });

    return;
  }

  if (!req.user || !["moderator", "admin"].includes(req.user.role)) {
    res.status(403).json({ error: "Forbidden" });

    return;
  }

  next();
};

/** Completed consumer operations are Bearer-only and never accept a cookie. */
export const requireCompletedMobileUser = [requireAuth, requireMobileUser];

/** Registration is the sole consumer exception for an SMS-verified provisional user. */
export const requireMobileRegistration = [
  requireAuth,
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (
      !authHeader ||
      req.headers.cookie ||
      !/^Bearer\s+\S+$/.test(String(authHeader))
    ) {
      res
        .status(403)
        .json({ error: "Registration requires a Bearer session." });

      return;
    }

    if (!req.user) {
      res
        .status(403)
        .json({ error: "Registration completion is not available." });

      return;
    }

    const [credential] = await db
      .select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, req.user.id), eq(account.providerId, "credential")))
      .limit(1);

    const access = evaluateMobileAccess(req.user, Boolean(credential));

    if (access.state !== "REGISTRATION_REQUIRED") {
      res.status(403).json({
        error: "Registration completion is not available.",
        code: access.state,
      });

      return;
    }

    const proofAt = req.session?.registrationPhoneProofAt
      ? new Date(req.session.registrationPhoneProofAt).getTime()
      : 0;

    const proofPhone = normalizePhoneNumber(req.session?.registrationPhoneProofNumber ?? "");
    const currentPhone = normalizePhoneNumber(req.user.phoneNumber ?? "");

    if (
      !proofAt ||
      Date.now() - proofAt > 30 * 60 * 1000 ||
      !proofPhone ||
      proofPhone !== currentPhone
    ) {
      res.status(403).json({
        error: "Registration session expired.",
        code: "REGISTRATION_SESSION_EXPIRED",
      });

      return;
    }

    next();
  },
];

/**
 * Middleware Factory: requireRole
 * Verifies that the authenticated user possesses one of the authorized roles: 'user' | 'moderator' | 'admin'.
 */
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res
        .status(401)
        .json({ error: "Unauthorized", message: "Authentication required." });

      return;
    }

    const userRole = req.user.role || "user";

    if (!allowedRoles.includes(userRole)) {
      res.status(403).json({
        error: "Forbidden",
        message: `Insufficient permissions. Requires role: ${allowedRoles.join(" or ")}, but currently assigned role is: ${userRole}.`,
      });

      return;
    }

    next();
  };
};

// Convenience shortcuts for canonical roles
export const requireAdmin = requireRole(["admin"]);
export const requireModeratorOrAdmin = requireRole(["moderator", "admin"]);
