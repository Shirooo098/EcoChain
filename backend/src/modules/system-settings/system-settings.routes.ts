import { Router } from "express";
import type { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "../../lib/db";
import { systemSettings } from "../../lib/schema";
import { requireAuth, requireAdmin } from "../../middleware/auth.middleware";
import { auth } from "../../lib/auth";

const SETTINGS_ROW_ID = 1;

const generalSettingsSchema = z.object({
  organizationName: z.string().min(1),
  contactEmail: z.string().email(),
  pointsToPesoRate: z.number().int().positive(),
  timezone: z.string().min(1),
});

const notificationPreferencesSchema = z.object({
  emailAlerts: z.boolean(),
  pushNotifications: z.boolean(),
  lowInventoryAlerts: z.boolean(),
  weeklyDigest: z.boolean(),
});

const maintenanceSettingsSchema = z.object({
  maintenanceMode: z.boolean(),
  maintenanceMessage: z.string().min(1),
});

const accessSettingsSchema = z.object({
  allowPublicRegistration: z.boolean(),
  requireEmailVerification: z.boolean(),
  defaultUserRole: z.enum(["user", "moderator", "admin"]),
  sessionIdleTimeoutMinutes: z.coerce.number().int().positive(),
  adminIpWhitelist: z.array(z.string()),
});

function toGeneral(row: typeof systemSettings.$inferSelect) {
  return {
    organizationName: row.organizationName,
    contactEmail: row.contactEmail,
    pointsToPesoRate: row.pointsToPesoRate,
    timezone: row.timezone,
  };
}

function toNotifications(row: typeof systemSettings.$inferSelect) {
  return {
    emailAlerts: row.emailAlerts,
    pushNotifications: row.pushNotifications,
    lowInventoryAlerts: row.lowInventoryAlerts,
    weeklyDigest: row.weeklyDigest,
  };
}

function toMaintenance(row: typeof systemSettings.$inferSelect) {
  return {
    maintenanceMode: row.maintenanceMode,
    maintenanceMessage: row.maintenanceMessage,
  };
}

function toAccess(row: typeof systemSettings.$inferSelect) {
  return {
    allowPublicRegistration: row.allowPublicRegistration,
    requireEmailVerification: row.requireEmailVerification,
    defaultUserRole: row.defaultUserRole,
    sessionIdleTimeoutMinutes: row.sessionIdleTimeoutMinutes,
    adminIpWhitelist: row.adminIpWhitelist,
  };
}

async function getOrCreateSettingsRow() {
  const [existing] = await db
    .select()
    .from(systemSettings)
    .where(eq(systemSettings.id, SETTINGS_ROW_ID))
    .limit(1);

  if (existing) return existing;

  const [created] = await db
    .insert(systemSettings)
    .values({ id: SETTINGS_ROW_ID })
    .returning();

  return created;
}

function toWebHeaders(req: Request): Headers {
  const headers = new Headers();
  for (const [key, value] of Object.entries(req.headers)) {
    if (Array.isArray(value)) {
      value.forEach((v) => headers.append(key, v));
    } else if (value) {
      headers.append(key, value);
    }
  }
  return headers;
}

export const systemSettingsRouter = Router();

systemSettingsRouter.use(requireAuth, requireAdmin);

systemSettingsRouter.get("/", async (_req: Request, res: Response) => {
  const row = await getOrCreateSettingsRow();
  res.json({
    general: toGeneral(row),
    notifications: toNotifications(row),
    maintenance: toMaintenance(row),
    access: toAccess(row),
  });
});

systemSettingsRouter.put("/general", async (req: Request, res: Response) => {
  const parsed = generalSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid general settings", issues: parsed.error.issues });
  }

  await getOrCreateSettingsRow();

  const [updated] = await db
    .update(systemSettings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(systemSettings.id, SETTINGS_ROW_ID))
    .returning();

  res.json(toGeneral(updated));
});

systemSettingsRouter.put("/notifications", async (req: Request, res: Response) => {
  const parsed = notificationPreferencesSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid notification preferences", issues: parsed.error.issues });
  }

  await getOrCreateSettingsRow();

  const [updated] = await db
    .update(systemSettings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(systemSettings.id, SETTINGS_ROW_ID))
    .returning();

  res.json(toNotifications(updated));
});

systemSettingsRouter.put("/maintenance", async (req: Request, res: Response) => {
  const parsed = maintenanceSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid maintenance settings", issues: parsed.error.issues });
  }

  await getOrCreateSettingsRow();

  const [updated] = await db
    .update(systemSettings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(systemSettings.id, SETTINGS_ROW_ID))
    .returning();

  res.json(toMaintenance(updated));
});

systemSettingsRouter.put("/access", async (req: Request, res: Response) => {
  const parsed = accessSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid access settings", issues: parsed.error.issues });
  }

  await getOrCreateSettingsRow();

  const [updated] = await db
    .update(systemSettings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(systemSettings.id, SETTINGS_ROW_ID))
    .returning();

  res.json(toAccess(updated));
});

systemSettingsRouter.post("/security/revoke-sessions", async (req: Request, res: Response) => {
  try {
    await auth.api.revokeOtherSessions({ headers: toWebHeaders(req) });
    res.status(204).send();
  } catch (err) {
    console.error("Failed to revoke sessions", err);
    res.status(500).json({ message: "Failed to revoke sessions" });
  }
});

systemSettingsRouter.post("/danger-zone/reset-demo-data", async (_req: Request, res: Response) => {
  try {
    await resetDemoData();
    res.status(204).send();
  } catch (err) {
    console.error("Failed to reset demo data", err);
    res.status(500).json({ message: "Failed to reset demo data" });
  }
});

// TODO: wire in your actual rewards/announcements/leaderboard tables and seed values.
async function resetDemoData() {
  await db.transaction(async (tx) => {
    void tx;
  });
}