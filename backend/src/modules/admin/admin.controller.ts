import { Request, Response } from "express";
import { desc } from "drizzle-orm";
import { db } from "../../lib/db";
import { auditLog, user, user as userTable } from "../../lib/schema";
import { auth } from "../../lib/auth";
import { sql } from "drizzle-orm";

export const logAudit = async (req: Request, res: Response) => {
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
};

export const getSystemGovernance = (req: Request, res: Response) => {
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
};

export const getAuditLog = async (req: Request, res: Response) => {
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
};

export const executeGovernanceAction = async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  const { newRole } = req.body;

  try {
    if (newRole) {
      await auth.api.setRole({
        body: { userId, role: newRole },
        headers: req.headers as any,
      });
    }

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
};

export const getUsers = async (req: Request, res: Response) => {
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
};

export const updateBanStatus = async (req: Request, res: Response) => {
  const userId = String(req.params.userId);
  const { banned, banReason, banExpiresIn } = req.body;

  try {
    if (banned) {
      await auth.api.banUser({
        body: {
          userId,
          banReason: banReason || "No reason provided",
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
};

export const removeUser = async (req: Request, res: Response) => {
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
};

export const getPointsDistributed = async (req: Request, res: Response) => {
  try {
    const result = await db
      .select({ total: sql<number>`COALESCE(SUM(${user.pointsBalance}), 0)` })
      .from(user);

    res.json({
      success: true,
      totalPointsDistributed: Number(result[0]?.total ?? 0),
    });
  } catch (error: any) {
    console.error("Failed to compute points distributed:", error);
    res.status(500).json({ error: "Failed to compute points distributed", details: error.message });
  }
};
