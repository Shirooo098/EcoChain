import { Router } from "express";
import type { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "../../lib/db";
import { systemSettings } from "../../lib/schema";
import { requireAuth, requireAdmin } from "../../middleware/auth.middleware";

const SETTINGS_ROW_ID = 1;

const generalSettingsSchema = z.object({
  organizationName: z.string().min(1),
  contactEmail: z.string().email(),
  pointsToPesoRate: z.number().int().positive(),
  timezone: z.string().min(1),
});

const maintenanceSettingsSchema = z.object({
  maintenanceMode: z.boolean(),
  maintenanceMessage: z.string().min(1),
});

// Trimmed to registration/signup fields only — session timeout and IP
// whitelist are admin-panel-only concerns and are no longer editable here.
const accessSettingsSchema = z.object({
  allowPublicRegistration: z.boolean(),
  requireEmailVerification: z.boolean(),
  defaultUserRole: z.enum(["user", "moderator", "admin"]),
});

const kioskSettingsSchema = z.object({
  kioskDefaultOpenTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  kioskDefaultCloseTime: z.string().regex(/^\d{2}:\d{2}$/, "Use HH:MM format"),
  kioskOfflineThresholdMinutes: z.coerce.number().int().positive(),
  defaultAnnouncementSlideDurationSeconds: z.coerce.number().int().positive(),
});

const mobileSettingsSchema = z.object({
  minMobileAppVersion: z.string(), // empty string = no enforcement
  lowInventoryThreshold: z.coerce.number().int().min(0),
});

function toGeneral(row: typeof systemSettings.$inferSelect) {
  return {
    organizationName: row.organizationName,
    contactEmail: row.contactEmail,
    pointsToPesoRate: row.pointsToPesoRate,
    timezone: row.timezone,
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
  };
}

function toKiosk(row: typeof systemSettings.$inferSelect) {
  return {
    kioskDefaultOpenTime: row.kioskDefaultOpenTime,
    kioskDefaultCloseTime: row.kioskDefaultCloseTime,
    kioskOfflineThresholdMinutes: row.kioskOfflineThresholdMinutes,
    defaultAnnouncementSlideDurationSeconds: row.defaultAnnouncementSlideDurationSeconds,
  };
}

function toMobile(row: typeof systemSettings.$inferSelect) {
  return {
    minMobileAppVersion: row.minMobileAppVersion,
    lowInventoryThreshold: row.lowInventoryThreshold,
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

export const systemSettingsRouter = Router();

systemSettingsRouter.use(requireAuth, requireAdmin);

systemSettingsRouter.get("/", async (_req: Request, res: Response) => {
  const row = await getOrCreateSettingsRow();
  res.json({
    general: toGeneral(row),
    maintenance: toMaintenance(row),
    access: toAccess(row),
    kiosk: toKiosk(row),
    mobile: toMobile(row),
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

systemSettingsRouter.put("/kiosk", async (req: Request, res: Response) => {
  const parsed = kioskSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid kiosk settings", issues: parsed.error.issues });
  }

  await getOrCreateSettingsRow();

  const [updated] = await db
    .update(systemSettings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(systemSettings.id, SETTINGS_ROW_ID))
    .returning();

  res.json(toKiosk(updated));
});

systemSettingsRouter.put("/mobile", async (req: Request, res: Response) => {
  const parsed = mobileSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid mobile settings", issues: parsed.error.issues });
  }

  await getOrCreateSettingsRow();

  const [updated] = await db
    .update(systemSettings)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(systemSettings.id, SETTINGS_ROW_ID))
    .returning();

  res.json(toMobile(updated));
});