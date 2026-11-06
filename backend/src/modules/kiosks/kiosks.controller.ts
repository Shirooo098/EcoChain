import { Request, Response } from "express";
import { and, asc, eq, isNull } from "drizzle-orm";
import { randomBytes, randomUUID } from "crypto";
import { db } from "../../lib/db";
import { kiosk } from "../../lib/schema";
import { hashKioskApiKey } from "../../middleware/kiosk-auth.middleware";
import { writeAuditEvent } from "../audit-log/audit.persistence";
import { kioskInputSchema } from "./kiosks.rules";

// Explicit so credentials never leave the backend.
const mobileKioskFields = {
  id: kiosk.id,
  name: kiosk.name,
  address: kiosk.address,
  latitude: kiosk.latitude,
  longitude: kiosk.longitude,
  openTime: kiosk.openTime,
  closeTime: kiosk.closeTime,
};

const adminKioskFields = {
  id: kiosk.id,
  name: kiosk.name,
  address: kiosk.address,
  openTime: kiosk.openTime,
  closeTime: kiosk.closeTime,
};

const auditActor = (req: Request) => ({
  actorId: req.user.id,
  actorName: req.user.name ?? "",
  actorRole: req.user.role ?? "",
  ipAddress: req.ip,
});

// GET /api/v1/kiosks — every kiosk currently in service. With just one row
// today this simply returns a single-item array; the frontend's nearest-
// sorting logic works identically whether it gets 1 kiosk or 50.
export const listKiosks = async (_req: Request, res: Response) => {
  try {
    const rows = await db
      .select(mobileKioskFields)
      .from(kiosk)
      .where(isNull(kiosk.retiredAt))
      .orderBy(asc(kiosk.createdAt));

    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch kiosks:", err);
    res.status(500).json({ error: "Failed to fetch kiosks" });
  }
};

// GET /api/v1/admin/kiosks
export const listAdminKiosks = async (_req: Request, res: Response) => {
  try {
    const kiosks = await db
      .select(adminKioskFields)
      .from(kiosk)
      .where(isNull(kiosk.retiredAt))
      .orderBy(asc(kiosk.createdAt));

    res.json({ kiosks });
  } catch (err) {
    console.error("Failed to fetch kiosks:", err);
    res.status(500).json({ error: "Failed to fetch kiosks" });
  }
};

// POST /api/v1/admin/kiosks — the only response that ever contains the API key.
export const createKiosk = async (req: Request, res: Response) => {
  const parsed = kioskInputSchema.safeParse(req.body);

  if (!parsed.success)
    return res.status(400).json({ error: "Invalid kiosk details." });

  const apiKey = randomBytes(32).toString("base64url");

  try {
    const created = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(kiosk)
        .values({
          id: randomUUID(),
          ...parsed.data,
          apiKeyHash: hashKioskApiKey(apiKey),
        })
        .returning(adminKioskFields);

      await writeAuditEvent(tx, { ...auditActor(req), kind: "kiosk_added", target: row.name });

      return row;
    });

    res.set("Cache-Control", "no-store");
    res.status(201).json({ kiosk: created, apiKey });
  } catch (err) {
    // Only the cause: the Drizzle error message includes query params, here the key hash.
    console.error("Failed to create kiosk:", err instanceof Error ? (err.cause ?? err.name) : "unknown error");
    res.status(500).json({ error: "Failed to create kiosk" });
  }
};

// PATCH /api/v1/admin/kiosks/:id
export const updateKiosk = async (req: Request, res: Response) => {
  const parsed = kioskInputSchema.safeParse(req.body);

  if (!parsed.success)
    return res.status(400).json({ error: "Invalid kiosk details." });

  const active = and(eq(kiosk.id, String(req.params.id)), isNull(kiosk.retiredAt));

  try {
    const updated = await db.transaction(async (tx) => {
      const [current] = await tx
        .select({ address: kiosk.address })
        .from(kiosk)
        .where(active)
        .for("update");

      if (!current) return null;

      const [row] = await tx
        .update(kiosk)
        .set({
          ...parsed.data,
          // Coordinates describe the old address; mobile geocodes the new one.
          ...(current.address !== parsed.data.address && { latitude: null, longitude: null }),
        })
        .where(active)
        .returning(adminKioskFields);

      await writeAuditEvent(tx, { ...auditActor(req), kind: "kiosk_updated", target: row.name });

      return row;
    });

    if (!updated) return res.status(404).json({ error: "Kiosk not found." });
    res.json({ kiosk: updated });
  } catch (err) {
    console.error("Failed to update kiosk:", err);
    res.status(500).json({ error: "Failed to update kiosk" });
  }
};

// DELETE /api/v1/admin/kiosks/:id — retires the kiosk. The row stays because
// reservations and submissions reference it, and the key stays so the Pi can
// still finalize what it already sorted (see requireActiveKiosk).
export const retireKiosk = async (req: Request, res: Response) => {
  try {
    const retired = await db.transaction(async (tx) => {
      const [row] = await tx
        .update(kiosk)
        .set({ retiredAt: new Date() })
        .where(and(eq(kiosk.id, String(req.params.id)), isNull(kiosk.retiredAt)))
        .returning({ id: kiosk.id, name: kiosk.name });

      if (row)
        await writeAuditEvent(tx, { ...auditActor(req), kind: "kiosk_retired", target: row.name });

      return row;
    });

    if (!retired) return res.status(404).json({ error: "Kiosk not found." });
    res.json({ id: retired.id });
  } catch (err) {
    console.error("Failed to retire kiosk:", err);
    res.status(500).json({ error: "Failed to retire kiosk" });
  }
};
