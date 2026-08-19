import { Router, Request, Response } from "express";
import { eq, desc } from "drizzle-orm";
import { db } from "../lib/db";
import { auditLog, session as sessionTable, user as userTable } from "../lib/schema";
import { requireAuth, requireVerifiedSMS, requireAdmin, requireModeratorOrAdmin, requireMobileUser } from "../middleware/auth.middleware";
import multer from "multer";
import { auth } from "../lib/auth";



export const protectedRouter = Router();
const upload = multer({ storage: multer.memoryStorage() });

console.log("DEBUG requireAuth is:", typeof requireAuth);

// Apply requireAuth requirement to all routes in this router
protectedRouter.use(requireAuth);


protectedRouter.post("/audit-log", requireAuth, async (req: Request, res: Response) => {
  const { actionType, action, target } = req.body;

  try {
    await db.insert(auditLog).values({
      id: crypto.randomUUID(),
      actorId: req.user.id,
      actorName: req.user.name,
      actorRole: req.user.role || "user",
      actionType,
      action,
      target,
      ipAddress: req.ip,
      createdAt: new Date(),
    });
    res.json({ success: true });
  } catch (error: any) {
    console.error("Failed to write audit log:", error);
    res.status(500).json({ error: "Failed to log event" });
  }
});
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
 * User Scanning Gateway Endpoint under Namespaced Domain Routing (/user/scan)
 * Authenticates via stateless Bearer token (Strict Platform-Role Gating), receives multipart image in RAM,
 * attaches ML_SERVICE_API_KEY to X-API-Key, and proxies directly to the inference microservice.
 */
protectedRouter.post(
  "/user/scan",
  requireMobileUser,
  upload.single("file"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const file = req.file;
      if (!file || !file.buffer) {
        res.status(400).json({ error: "Bad Request", message: "An image file payload is required for detection." });
        return;
      }

      const mlServiceUrl = process.env.ML_SERVICE_URL || "http://localhost:8000";
      const mlApiKey = process.env.ML_SERVICE_API_KEY || "test_ml_service_secret";

      const blob = new Blob([file.buffer], { type: file.mimetype || "application/octet-stream" });
      const formData = new FormData();
      formData.append("file", blob, file.originalname || "scan.jpg");

      const mlRes = await fetch(`${mlServiceUrl}/predict`, {
        method: "POST",
        headers: {
          "X-API-Key": mlApiKey,
        },
        body: formData,
      });

      if (!mlRes.ok) {
        const errText = await mlRes.text();
        res.status(mlRes.status || 502).json({
          error: "Inference Proxy Error",
          details: errText || mlRes.statusText,
        });
        return;
      }

      const data = await mlRes.json();
      res.status(200).json(data);
    } catch (err: any) {
      console.error("Error proxying scanning request to ML microservice:", err);
      res.status(502).json({ error: "Gateway Timeout or Unreachable ML Service", details: err.message });
    }
  }
);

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

protectedRouter.get("/audit-log", requireAdmin, async (req: Request, res: Response) => {
  try {
    const entries = await db
      .select()
      .from(auditLog)
      .orderBy(desc(auditLog.createdAt))
      .limit(100);

    res.json({
      success: true,
      entries: entries.map((e) => ({
        id: e.id,
        timestamp: e.createdAt.toLocaleString("en-US", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "numeric",
          minute: "2-digit",
        }),
        actor: { name: e.actorName, role: e.actorRole },
        actionType: e.actionType,
        action: e.action,
        target: e.target,
        ipAddress: e.ipAddress ?? "—",
      })),
    });
  } catch (error: any) {
    console.error("Failed to fetch audit log:", error);
    res.status(500).json({ error: "Failed to fetch audit log" });
  }
});

/**
 * Admin Governance Endpoint: Modify Role & Strict Multi-Client Revocation
 * Enforces immediate session termination across all devices (Web cookies & Mobile Bearer tokens)
 * whenever an Admin changes an account role or executes a governance action per ADR 0003.
 */
protectedRouter.post("/admin/users/:userId/governance-action", requireAdmin, async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  const { newRole } = req.body;

  try {
    if (newRole) {
      await auth.api.setRole({
        body: { userId, role: newRole },
        headers: req.headers as any,
      });
    }

    // Still enforce ADR 0003: revoke all sessions after a role change
    await auth.api.revokeUserSessions({
      body: { userId },
      headers: req.headers as any,
    });

    res.json({
      success: true,
      message: `Role updated to ${newRole}. All active sessions revoked.`,
      targetUserId: userId,
      assignedRole: newRole,
      sessionsRevoked: true,
    });
  } catch (error: any) {
    console.error("Error executing governance action:", error);
    res.status(500).json({ error: "Governance execution failed", details: error.message });
  }
});

/////luis added


protectedRouter.get("/users", requireAdmin, async (req: Request, res: Response) => {
  try {
    const users = await db.select().from(userTable);

    res.json({
      success: true,
      users: users.map((u) => ({
        id: u.id,
        name: u.name,
        avatarUrl: u.image ?? undefined,
        verified: u.phoneNumberVerified ?? false,
        status: u.banned ? "banned" : "active",
        role: u.role || "user",
        banReason: u.banReason ?? null,
        banExpires: u.banExpires ?? null, 
        barangay: "—",
        pointsBalance: 0,
      })),
    });
  } catch (error: any) {
    console.error("Error fetching users:", error);
    res.status(500).json({ error: "Failed to fetch users", details: error.message });
  }
});

/**
 * Admin Governance Endpoint: Ban / Unban User
 * Banning enforces ADR 0003 Strict Multi-Client Revocation, identical to role changes:
 * setting banned=true immediately deletes all active sessions (web & mobile) so the
 * ban takes effect on the user's very next request rather than at token expiry.
 * Unbanning does not touch sessions — there is nothing to revoke.
 */
protectedRouter.patch("/admin/users/:userId/ban", requireAdmin, async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  const { banned, banReason, banExpiresIn } = req.body;

  try {
    if (banned) {
      await auth.api.banUser({
        body: {
          userId,
          banReason: banReason || "No reason provided",
          // banExpiresIn is in seconds; omit for a permanent ban
          ...(banExpiresIn ? { banExpiresIn } : {}),
        },
        headers: req.headers as any,
      });
    } else {
      await auth.api.unbanUser({
        body: { userId },
        headers: req.headers as any,
      });
    }

    res.json({
      success: true,
      message: banned
        ? `User ${userId} banned${banExpiresIn ? " temporarily" : " permanently"}. Sessions revoked.`
        : `User ${userId} unbanned.`,
      targetUserId: userId,
      banned: !!banned,
    });
  } catch (error: any) {
    console.error("Error updating ban status:", error);
    res.status(500).json({ error: "Failed to update ban status", details: error.message });
  }
});

protectedRouter.delete("/admin/users/:userId", requireAdmin, async (req: Request, res: Response) => {
  const userId = String(req.params.userId);

  try {
    await auth.api.removeUser({
      body: { userId },
      headers: req.headers as any,
    });

    res.json({
      success: true,
      message: `User ${userId} removed.`,
      targetUserId: userId,
    });
  } catch (error: any) {
    console.error("Error removing user:", error);
    res.status(500).json({ error: "Failed to remove user", details: error.message });
  }
});

