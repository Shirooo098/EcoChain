import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { kiosk } from "../../lib/schema";
import { issueDepositPass } from "../../lib/deposit-pass";

export async function issuePass(req: Request, res: Response) {
  const kioskId = String(req.params.kioskId);

  const [row] = await db
    .select({ id: kiosk.id })
    .from(kiosk)
    .where(eq(kiosk.id, kioskId))
    .limit(1);

  if (!row) return res.status(404).json({ error: "Kiosk not found" });
  const ttl = Math.min(Math.max(Number(req.body?.ttlSeconds) || 300, 30), 900);

  try {
    return res.status(201).json({
      kioskId: row.id,
      pass: issueDepositPass(req.user.id, row.id, ttl),
      expiresIn: ttl,
    });
  } catch {
    return res.status(500).json({ error: "Unable to issue deposit pass" });
  }
}
