import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { user as userTable } from "../../lib/schema";
import { auth } from "../../lib/auth";
import { z } from "zod";
import { writeAuditEventBestEffort } from "../audit-log/audit.persistence";

const roleInput = z.object({ newRole: z.enum(["user", "moderator", "admin"]) });
const identifier = z.string().trim().min(1).max(128);

const banInput = z.object({
  banned: z.boolean(),
  banReason: z.string().trim().optional(),
  banExpiresIn: z.union([z.literal(86400), z.literal(604800), z.literal(2592000)]).optional()
}).superRefine((value, ctx) => {
    if (value.banned && (!value.banReason || value.banReason.length < 3 || value.banReason.length > 500))
    ctx.addIssue({ code: "custom", path: ["banReason"], message: "banReason is required and must be 3-500 characters." });
});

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


export const executeGovernanceAction = async (req: Request, res: Response) => {
  const userIdResult = identifier.safeParse(req.params.userId);

  if (!userIdResult.success) return res.status(400).json({ error: "Invalid user identifier." });
  const userId = userIdResult.data;
  const parsed = roleInput.safeParse(req.body);

  if (!parsed.success) return res.status(400).json({ error: "newRole must be user, moderator, or admin." });
  const { newRole } = parsed.data;

  try {
    const [target] = await db.select({ name: userTable.name }).from(userTable).where(eq(userTable.id, userId)).limit(1);

    if (!target) return void res.status(404).json({ error: "User not found." });
    await auth.api.revokeUserSessions({
      body: { userId },
      headers: req.headers as any,
    });

    if (newRole) {
      await auth.api.setRole({
        body: { userId, role: newRole as any },
        headers: req.headers as any,
      });
    }

    await writeAuditEventBestEffort(db, { actorId: req.user.id, actorName: req.user.name, actorRole: req.user.role ?? "user", kind: "role_changed", newRole, target: target.name, ipAddress: req.ip });

    res.json({
      success: true,
      message: `Role updated to ${newRole}. All active sessions revoked.`,
      targetUserId: userId,
      assignedRole: newRole,
      sessionsRevoked: true,
    });
  } catch (error: any) {
    console.error("Error executing governance action:", error);
    res.status(500).json({ error: "Governance execution failed" });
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
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

export const updateBanStatus = async (req: Request, res: Response) => {
  const userIdResult = identifier.safeParse(req.params.userId);

  if (!userIdResult.success) return res.status(400).json({ error: "Invalid user identifier." });
  const userId = userIdResult.data;
  const parsed = banInput.safeParse(req.body);

  if (!parsed.success) return res.status(400).json({ error: "banned must be a boolean and banExpiresIn must be a positive integer." });
  const { banned, banReason, banExpiresIn } = parsed.data;

  try {
    const [target] = await db.select({ name: userTable.name, role: userTable.role }).from(userTable).where(eq(userTable.id, userId)).limit(1);

    if (!target) return void res.status(404).json({ error: "User not found." });

    if (req.user?.role === "moderator") {
      if ((target.role ?? "user") !== "user") {
        res.status(403).json({ error: "Moderators may only manage ordinary users." });

        return;
      }
    }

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

    await writeAuditEventBestEffort(db, banned ? { actorId: req.user.id, actorName: req.user.name, actorRole: req.user.role ?? "user", kind: "user_banned", reason: banReason!, target: target.name, ipAddress: req.ip } : { actorId: req.user.id, actorName: req.user.name, actorRole: req.user.role ?? "user", kind: "user_unbanned", target: target.name, ipAddress: req.ip });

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
    res.status(500).json({ error: "Failed to update ban status" });
  }
};

export const removeUser = async (req: Request, res: Response) => {
  const userIdResult = identifier.safeParse(req.params.userId);

  if (!userIdResult.success) return res.status(400).json({ error: "Invalid user identifier." });
  const userId = userIdResult.data;

  try {
    const [target] = await db.select({ name: userTable.name }).from(userTable).where(eq(userTable.id, userId)).limit(1);

    if (!target) return void res.status(404).json({ error: "User not found." });
    await auth.api.removeUser({
      body: { userId },
      headers: req.headers as any,
    });
    await writeAuditEventBestEffort(db, { actorId: req.user.id, actorName: req.user.name, actorRole: req.user.role ?? "user", kind: "user_removed", target: target.name, ipAddress: req.ip });

    res.json({
      success: true,
      message: `User ${userId} removed.`,
      targetUserId: userId,
    });
  } catch (error: any) {
    console.error("Error removing user:", error);
    res.status(500).json({ error: "Failed to remove user" });
  }
};
