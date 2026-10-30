import { Request, Response } from "express";
import { sql } from "drizzle-orm";
import { db } from "../../lib/db";
import { randomUUID } from "crypto";

// Absolute date + time — audit logs are read as a timeline, so exact
// ordering/timing matters more here than the relative "42 days ago" style
// used elsewhere in the app.
function formatLogTimestamp(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;

  return d.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

// Call this from any endpoint/hook where a security-relevant event
// happens (password change, new session, email verified, etc.) to APPEND
// a new row — never update one in place. Failures here are logged but
// swallowed so a broken audit insert never blocks the real action.
export async function logSecurityEvent(
  userId: string,
  eventType: string,
  label: string,
) {
  try {
    await db.execute(sql`
      INSERT INTO "security_audit_log" (id, user_id, event_type, label, created_at)
      VALUES (${randomUUID()}, ${userId}, ${eventType}, ${label}, NOW())
    `);
  } catch (err) {
    console.error(`Failed to log security event "${eventType}":`, err);
  }
}

// GET /api/v1/security/activity?limit=20
export const getSecurityActivity = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const limit = Math.min(Number(req.query.limit) || 20, 100);

    const result = await db.execute(sql`
      SELECT id, event_type, label, created_at
      FROM "security_audit_log"
      WHERE user_id = ${userId}
      ORDER BY created_at DESC
      LIMIT ${limit}
    `);

    const activity = (result.rows as any[]).map((row) => ({
      key: row.id,
      label: row.label,
      timestamp: formatLogTimestamp(row.created_at),
    }));

    res.json({ activity });
  } catch (err) {
    console.error("Failed to fetch security activity:", err);
    res.status(500).json({ error: "Failed to fetch security activity" });
  }
};