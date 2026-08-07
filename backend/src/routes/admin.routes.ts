import { Router, Request, Response } from "express";
import { desc } from "drizzle-orm";
import { db } from "../lib/db";
import { auditLog, user as userTable } from "../lib/schema";
import { requireAuth, requireAdmin } from "../middleware/auth.middleware";
import { auth } from "../lib/auth";

export const adminRouter = Router();

// Apply requireAuth requirement to all routes in this router
adminRouter.use(requireAuth);

adminRouter.post("/audit-log", async (req: Request, res: Response) => {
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
 * Admin Endpoint
 * Accessible strictly by root 'admin' role users.
 */
adminRouter.get("/admin/system-governance", requireAdmin, (req: Request, res: Response) => {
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

adminRouter.get("/audit-log", requireAdmin, async (req: Request, res: Response) => {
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
adminRouter.post("/admin/users/:userId/governance-action", requireAdmin, async (req: Request, res: Response) => {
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

adminRouter.get("/users", requireAdmin, async (req: Request, res: Response) => {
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
adminRouter.patch("/admin/users/:userId/ban", requireAdmin, async (req: Request, res: Response) => {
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

adminRouter.delete("/admin/users/:userId", requireAdmin, async (req: Request, res: Response) => {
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
