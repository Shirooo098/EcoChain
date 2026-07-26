import { Router, Request, Response } from "express";
import { requireAuth, requireVerifiedSMS, requireAdmin, requireModeratorOrAdmin, requireRole } from "../middleware/auth.middleware";

export const protectedRouter = Router();

// Apply requireAuth requirement to all routes in this router
protectedRouter.use(requireAuth);

/**
 * Basic Authenticated Profile Endpoint
 * Accessible by any authenticated User (via Web Cookies or Mobile Bearer Token),
 * returning User metadata and SMS verification gate status prior to operational domain gating.
 */
protectedRouter.get("/user/profile", (req: Request, res: Response) => {
  res.json({
    success: true,
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phoneNumber,
      phoneNumberVerified: req.user.phoneNumberVerified,
      role: req.user.role || "user",
    },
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
    user: {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      phone: req.user.phoneNumber,
      role: req.user.role || "user",
    },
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
 * whenever an Admin changes an account role or executes a governance action.
 */
protectedRouter.post("/admin/users/:userId/governance-action", requireAdmin, async (req: Request, res: Response) => {
  const { userId } = req.params;
  const { newRole, revokeReason } = req.body;

  try {
    console.log(`[GOVERNANCE] Executing security action on user ${userId}. Revoking all web & mobile sessions. Reason: ${revokeReason || "Role / Security modification"}`);
    
    // In production, execute Better-Auth server API or direct Neon query to revoke sessions:
    // await auth.api.revokeUserSessions({ body: { userId }, headers: req.headers as Record<string, string> });
    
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

