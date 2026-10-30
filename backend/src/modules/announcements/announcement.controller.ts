import { Request, Response } from "express";
import { and, desc, eq, isNull, lte, or, gt, sql } from "drizzle-orm";
import { db } from "../../lib/db";
import { announcement, user } from "../../lib/schema";
import { randomUUID } from "crypto";
import { z } from "zod";

const MARIKINA_BARANGAYS = [
  "Barangka", "Calumpang", "Concepcion Uno", "Jesus De La Peña", "Malanday", "Nangka", "Parang", "San Roque",
  "Santa Elena", "Santo Niño", "Tañong", "Concepcion Dos", "Marikina Heights", "Industrial Valley", "Fortune", "Tumana",
] as const;

const barangayByKey = new Map(MARIKINA_BARANGAYS.map((name) => [name.toLowerCase(), name]));

function normalizeBarangay(value: string): string | null {
  const key = value.trim().replace(/^barangay\s+/i, "").replace(/\s+/g, " ").toLowerCase();

  return barangayByKey.get(key) ?? null;
}

const announcementInput = z.object({
  title: z.string().trim().min(1).max(80),
  body: z.string().trim().min(1).max(500),
  target: z.enum(["all", "barangay"]),
  barangay: z.string().trim().min(1).max(200).nullable().optional(),
  subtitle: z.string().trim().max(120).nullable().optional(),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
  startAt: z.string().datetime().nullable().optional(),
  endAt: z.string().datetime().nullable().optional(),
  slideDurationSeconds: z.number().int().min(3).max(120).default(10),
  kioskIds: z.array(z.string().min(1)).max(100).nullable().optional(),
}).strict().superRefine((value, ctx) => {
  if (value.target === "barangay" && !value.barangay) {
    ctx.addIssue({ code: "custom", path: ["barangay"], message: "barangay is required for barangay announcements" });
  }

  if (value.target === "all" && value.barangay) {
    ctx.addIssue({ code: "custom", path: ["barangay"], message: "barangay must be empty for all announcements" });
  }

  const start = value.startAt ? new Date(value.startAt) : null;
  const end = value.endAt ? new Date(value.endAt) : null;

  if (end && start && end <= start) {
    ctx.addIssue({ code: "custom", path: ["endAt"], message: "End date must be after the start date." });
  }

  if (end && end <= new Date()) {
    ctx.addIssue({ code: "custom", path: ["endAt"], message: "End date must be in the future." });
  }
});

export const createAnnouncement = async (req: Request, res: Response) => {
  const parsed = announcementInput.safeParse(req.body);

  if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid announcement." });

  try {
    const value = parsed.data;

    const barangay = value.target === "barangay" && value.barangay
      ? normalizeBarangay(value.barangay)
      : null;

    if (value.target === "barangay" && !barangay)
      return res.status(400).json({ error: "Invalid Marikina barangay." });

    const now = new Date();
    const startAt = value.startAt ? new Date(value.startAt) : null;
    const endAt = value.endAt ? new Date(value.endAt) : null;

    const [created] = await db.insert(announcement).values({
      id: randomUUID(),
      title: value.title,
      body: value.body,
      subtitle: value.subtitle || null,
      target: value.target,
      barangay,
      priority: value.priority,
      startAt,
      endAt,
      slideDurationSeconds: value.slideDurationSeconds,
      kioskIds: value.kioskIds ?? null,
      // Stays "Sent" so the mobile /mine query (status = Sent + start/end window)
      // picks it up automatically once startAt arrives.
      status: "Sent",
      sentAt: startAt && startAt > now ? startAt : now,
      sentById: req.user!.id,
      sentByName: req.user!.name,
    }).returning();

    res.status(201).json({ announcement: created });
  } catch (err) {
    console.error("Failed to create announcement:", err);
    res.status(500).json({ error: "Failed to create announcement" });
  }
};

export const listAnnouncementHistory = async (req: Request, res: Response) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
    const rows = await db.select().from(announcement).orderBy(desc(sql`coalesce(${announcement.sentAt}, ${announcement.createdAt})`));

    const needle = search.toLowerCase();

    const filtered = search
      ? rows.filter((row) => `${row.title} ${row.subtitle ?? ""} ${row.body}`.toLowerCase().includes(needle))
      : rows;

    // Display status: scheduled / expired are derived from the time window.
    const now = new Date();

    const announcements = filtered.map((row) => ({
      ...row,
      status:
        row.startAt && row.startAt > now ? "Scheduled"
        : row.endAt && row.endAt <= now ? "Expired"
        : row.status,
    }));

    res.json({ announcements });
  } catch (err) {
    console.error("Failed to fetch announcement history:", err);
    res.status(500).json({ error: "Failed to fetch announcement history" });
  }
};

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
            and(
              eq(announcement.target, "barangay"),
              barangay
                ? sql`regexp_replace(regexp_replace(lower(trim(${announcement.barangay})), '^barangay[[:space:]]+', ''), '[[:space:]]+', ' ', 'g') = regexp_replace(regexp_replace(lower(trim(${barangay})), '^barangay[[:space:]]+', ''), '[[:space:]]+', ' ', 'g')`
                : sql`false`,
            ),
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