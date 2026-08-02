import { Router, Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../lib/db";
import { session as sessionTable, user as userTable } from "../lib/schema";
import { requireAuth, requireVerifiedSMS, requireAdmin, requireModeratorOrAdmin } from "../middleware/auth.middleware";

export const protectedRouter = Router();

// Apply requireAuth requirement to all routes in this router
protectedRouter.use(requireAuth);

/**
 * Reusable User Metadata Projection Helper.
 * Ensures consistent serialization of user profile fields and verification status across endpoints.
 */
function projectUserMetadata(user: any) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phoneNumber,
    phoneNumberVerified: user.phoneNumberVerified,
    role: user.role || "user",
  };
}

/**
 * Basic Authenticated Profile Endpoint
 * Accessible by any authenticated User (via Web Cookies or Mobile Bearer Token),
 * returning User metadata and SMS verification gate status prior to operational domain gating.
 */
protectedRouter.get("/user/profile", (req: Request, res: Response) => {
  res.json({
    success: true,
    user: projectUserMetadata(req.user),
  });
});

// Apply SMS Verification requirement to all operational domain routes below
protectedRouter.use(requireVerifiedSMS);

/**
 * General Verified User Endpoint
 * Accessible by any User, Moderator, or Admin whose phone number is unique and verified via SMS.
 */
protectedRouter.get("/dashboard", (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Welcome to the EcoChain dashboard! Your session is authenticated and SMS verified.",
    user: projectUserMetadata(req.user),
  });
});

/**
 * Moderator Endpoint
 * Accessible only by users with 'moderator' or 'admin' roles.
 */
protectedRouter.get("/moderation/queue", requireModeratorOrAdmin, (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "Moderation queue loaded successfully.",
    role: req.user.role,
    items: [
      { id: "mod-1", type: "Eco-Activity Report", status: "pending_review" },
      { id: "mod-2", type: "Carbon Record Verification", status: "flagged" },
    ],
  });
});

/**
 * Admin Endpoint
 * Accessible strictly by root 'admin' role users.
 */
protectedRouter.get("/admin/system-governance", requireAdmin, (req: Request, res: Response) => {
  res.json({
    success: true,
    message: "System Governance Portal accessed.",
    metrics: {
      activeDatabase: "Neon PostgreSQL",
      authEngine: "Better-Auth",
      authClients: "Web (Cookies) & Mobile (Bearer Token)",
      systemStatus: "Healthy",
    },
  });
});

/**
 * Admin Governance Endpoint: Modify Role & Strict Multi-Client Revocation
 * Enforces immediate session termination across all devices (Web cookies & Mobile Bearer tokens)
 * whenever an Admin changes an account role or executes a governance action per ADR 0003.
 */
protectedRouter.post("/admin/users/:userId/governance-action", requireAdmin, async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  const { newRole, revokeReason } = req.body;

  try {
    console.log(`[GOVERNANCE] Executing security action on user ${userId}. Revoking all web & mobile sessions. Reason: ${revokeReason || "Role / Security modification"}`);
    
    if (newRole) {
      // Update target user's role in PostgreSQL
      await db.update(userTable).set({ role: newRole }).where(eq(userTable.id, userId));
    }

    // Enforce ADR 0003 Strict Multi-Client Revocation: Immediately prune all active user sessions from PostgreSQL
    const deletedSessions = await db.delete(sessionTable).where(eq(sessionTable.userId, userId));
    
    res.json({
      success: true,
      message: `Governance action applied to user ${userId}. Strict Multi-Client Revocation enforced across all active mobile and web sessions.`,
      targetUserId: userId,
      assignedRole: newRole || "unmodified",
      sessionsRevoked: true,
    });
  } catch (error: any) {
    console.error("Error executing governance action:", error);
    res.status(500).json({ error: "Governance execution failed", details: error.message });
  }
});
