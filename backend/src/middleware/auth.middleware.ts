import { Request, Response, NextFunction } from "express";
import { auth } from "../lib/auth";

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
export const requireAuth = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const sessionData = await auth.api.getSession({
      headers: req.headers as Headers | unknown as Record<string, string>,
    });

    if (!sessionData || !sessionData.user) {
      res.status(401).json({ 
        error: "Unauthorized", 
        message: "Authentication required via Cookie or Bearer Token." 
      });
      return;
    }

    req.user = sessionData.user;
    req.session = sessionData.session;
    next();
  } catch (error) {
    console.error("Error verifying authentication session:", error);
    res.status(500).json({ error: "Internal Server Error during session verification." });
  }
};

/**
 * Middleware: requireVerifiedSMS
 * Enforces the core domain rule: Do not allow users to access core system functionality
 * or operate as a logged-in user before verifying their unique phone number via SMS OTP.
 * Must be chained after `requireAuth`.
 */
export const requireVerifiedSMS = (req: Request, res: Response, next: NextFunction): void => {
  if (!req.user) {
    res.status(401).json({ error: "Unauthorized", message: "User session required." });
    return;
  }

  // Check if phone number exists and has completed SMS OTP verification
  const isVerified = req.user.phoneNumberVerified === true || req.user.phoneNumberVerified === "true";
  const hasPhone = !!req.user.phoneNumber;

  if (!hasPhone || !isVerified) {
    res.status(403).json({
      error: "Phone Verification Required",
      message: "You must register a unique telephone number and complete SMS OTP verification before logging in or accessing this resource.",
      code: "SMS_VERIFICATION_REQUIRED",
    });
    return;
  }

  next();
};

/**
 * Middleware Factory: requireRole
 * Verifies that the authenticated user possesses one of the authorized roles: 'user' | 'moderator' | 'admin'.
 */
export const requireRole = (allowedRoles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized", message: "Authentication required." });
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
