import { Request, Response } from "express";
import { asc } from "drizzle-orm";
import { db } from "../../lib/db";
import { kiosk } from "../../lib/schema";

// GET /api/v1/kiosks — every kiosk currently on record. With just one row
// today this simply returns a single-item array; the frontend's nearest-
// sorting logic works identically whether it gets 1 kiosk or 50.
export const listKiosks = async (_req: Request, res: Response) => {
  try {
    const rows = await db.select().from(kiosk).orderBy(asc(kiosk.createdAt));
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch kiosks:", err);
    res.status(500).json({ error: "Failed to fetch kiosks" });
  }
};