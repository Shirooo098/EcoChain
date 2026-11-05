import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { systemSettings } from "../../lib/schema";

export async function getRegistrationSetting(
  _req: Request,
  res: Response,
): Promise<void> {
  const rows = await db
    .select({ allowPublicRegistration: systemSettings.allowPublicRegistration })
    .from(systemSettings)
    .where(eq(systemSettings.id, 1))
    .limit(1);

  res.json({
    allowPublicRegistration: rows[0]?.allowPublicRegistration ?? true,
  });
}

export async function updateRegistrationSetting(
  req: Request,
  res: Response,
): Promise<void> {
  if (typeof req.body?.allowPublicRegistration !== "boolean") {
    res.status(400).json({ error: "allowPublicRegistration must be boolean" });

    return;
  }

  const value = req.body.allowPublicRegistration;

  const rows = await db
    .insert(systemSettings)
    .values({ id: 1, allowPublicRegistration: value })
    .onConflictDoUpdate({
      target: systemSettings.id,
      set: { allowPublicRegistration: value, updatedAt: new Date() },
    })
    .returning({
      allowPublicRegistration: systemSettings.allowPublicRegistration,
    });

  res.json(rows[0]);
}
