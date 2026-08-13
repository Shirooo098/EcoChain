import { Request, Response } from "express";
import { and, desc, eq, isNull, lte, or, gt, sql } from "drizzle-orm";
import { db } from "../../lib/db";
import { announcement, user } from "../../lib/schema";

// GET /api/v1/announcements/mine — announcements targeted at "all" users, or
// specifically at the authenticated user's barangay, that are currently
// live (status Sent, and within startAt/endAt if those are set).
export const listMyAnnouncements = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const [userRow] = await db.select().from(user).where(eq(user.id, userId)).limit(1);
    const barangay = userRow?.barangay ?? null;

    const now = new Date();

    const rows = await db
      .select()
      .from(announcement)
      .where(
        and(
          eq(announcement.status, "Sent"),
          or(isNull(announcement.startAt), lte(announcement.startAt, now)),
          or(isNull(announcement.endAt), gt(announcement.endAt, now)),
          or(
            eq(announcement.target, "all"),
            and(eq(announcement.target, "barangay"), barangay ? eq(announcement.barangay, barangay) : sql`false`),
          ),
        ),
      )
      .orderBy(desc(announcement.sentAt));

    res.json(
      rows.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.body,
        priority: a.priority,
        sentAt: (a.sentAt ?? a.createdAt).toISOString(),
      })),
    );
  } catch (err) {
    console.error("Failed to fetch announcements:", err);
    res.status(500).json({ error: "Failed to fetch announcements" });
  }
};