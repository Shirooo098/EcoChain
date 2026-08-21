import { randomUUID } from "crypto";
import { and, desc, ilike, eq, or, isNull } from "drizzle-orm";

import { db } from "../../lib/db";
import { announcement } from "../../lib/schema";

import type { AnnouncementDraft } from "./announcements.types";

export async function createAnnouncement(
  draft: AnnouncementDraft,
  sentBy?: { id: string; name: string } | null
) {
  const [row] = await db
    .insert(announcement)
    .values({
      id: randomUUID(),
      title: draft.title,
      body: draft.body,
      target: draft.target,
      barangay: draft.barangay,
      sentById: sentBy?.id ?? null,
      sentByName: sentBy?.name ?? null,
      sentAt: new Date(),
      status: "Sent",
    })
    .returning();

  return row;
}

export async function getAnnouncementHistory(
  opts: { search?: string; limit?: number; offset?: number } = {}
) {
  const { search, limit = 50, offset = 0 } = opts;

  return db.query.announcement.findMany({
    where: search
      ? or(
          ilike(announcement.title, `%${search}%`),
          ilike(announcement.body, `%${search}%`)
        )
      : undefined,
    orderBy: desc(announcement.sentAt),
    limit,
    offset,
  });
}

export async function getAnnouncementsForUser(userBarangay: string | null) {
  return db.query.announcement.findMany({
    where: or(
      eq(announcement.target, "all"),
      and(
        eq(announcement.target, "barangay"),
        userBarangay ? eq(announcement.barangay, userBarangay) : isNull(announcement.barangay)
      )
    ),
    orderBy: desc(announcement.sentAt),
    limit: 50,
  });
}