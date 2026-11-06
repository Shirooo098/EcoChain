import { Request, Response } from "express";
import { eq, and, inArray, desc, ne, or, isNull, gt, gte, lt, ilike, exists, count, sql, type SQL } from "drizzle-orm";
import { db } from "../../lib/db";
import {
  redemption,
  redemptionItem,
  reward,
  user,
  userNotification,
} from "../../lib/schema";
import { credit } from "../../lib/points-ledger";
import { computeStockStatus } from "../rewards/rewards.controller";
import { z } from "zod";
import { randomUUID } from "crypto";
import { containsPattern, parseListQuery } from "../../lib/list-query";
import { listRedemptionsQuerySchema, manilaDayRange, rejectionReasonSchema } from "./redemptions.rules";
import { writeAuditEvent } from "../audit-log/audit.persistence";

const redemptionId = z.string().uuid();

// GET /api/v1/admin/redemptions/scan/:claimCode
export const scanRedemption = async (req: Request, res: Response) => {
  try {
    const parsedCode = z.string().trim().min(1).max(128).safeParse(req.params.claimCode);

    if (!parsedCode.success) return res.status(400).json({ error: "Invalid claim code." });
    const claimCode = parsedCode.data.toUpperCase();

    if (!claimCode)
      return res.status(400).json({ error: "claimCode is required." });

    const [row] = await db
      .select()
      .from(redemption)
      .where(eq(redemption.claimCode, claimCode))
      .limit(1);

    if (!row)
      return res
        .status(404)
        .json({ error: "This code is invalid, expired, or already redeemed." });

    if (row.status !== "pending_pickup" || (row.expiresAt && row.expiresAt <= new Date()))
      return res.status(409).json({ error: "This code is invalid, expired, or already redeemed." });

    const [userRow] = await db
      .select()
      .from(user)
      .where(eq(user.id, row.userId))
      .limit(1);

    const items = await db
      .select()
      .from(redemptionItem)
      .where(eq(redemptionItem.redemptionId, row.id));

    res.json({
      redemption: {
        id: row.id,
        claimCode: row.claimCode,
        status: row.status,
        totalPoints: row.totalPoints,
        createdAt: row.redeemedAt.toISOString(),
      },
      user: userRow
        ? { id: userRow.id, name: userRow.name, email: userRow.email }
        : null,
      items: items.map((it) => ({
        rewardId: it.rewardId,
        title: it.title,
        quantity: it.quantity,
        pointsPerItem: it.points,
        subtotalPoints: it.points * it.quantity,
      })),
    });
  } catch (err) {
    console.error("Failed to scan redemption:", err);
    res.status(500).json({ error: "Failed to look up redemption." });
  }
};

// POST /api/v1/admin/redemptions/:id/confirm
export const confirmRedemption = async (req: Request, res: Response) => {
  try {
    const parsedId = redemptionId.safeParse(req.params.id);

    if (!parsedId.success) return res.status(400).json({ error: "Invalid redemption identifier." });
    const id = parsedId.data;
    const admin = (req as any).user;
    const now = new Date();

    const [updated] = await db
      .update(redemption)
      .set({
        status: "collected",
        processedBy: admin.id,
        processedByName: admin.name,
        processedAt: new Date(),
      })
      .where(
        and(
          eq(redemption.id, id),
          eq(redemption.status, "pending_pickup"),
          or(isNull(redemption.expiresAt), gt(redemption.expiresAt, now)),
        ),
      )
      .returning();

    if (!updated) {
      const [existing] = await db
        .select()
        .from(redemption)
        .where(eq(redemption.id, id))
        .limit(1);

      if (!existing)
        return res.status(404).json({ error: "Redemption not found." });

      return res
        .status(409)
        .json({ error: "This redemption is invalid, expired, or already processed." });
    }

    const items = await db
      .select()
      .from(redemptionItem)
      .where(eq(redemptionItem.redemptionId, updated.id));

    res.json({
      redemption: updated,
      items: items.map((it) => ({
        rewardId: it.rewardId,
        title: it.title,
        quantity: it.quantity,
        pointsPerItem: it.points,
        subtotalPoints: it.points * it.quantity,
      })),
    });
  } catch (err) {
    console.error("Failed to confirm redemption:", err);
    res.status(500).json({ error: "Failed to confirm redemption." });
  }
};

// POST /api/v1/admin/redemptions/:id/reject
// POST /api/v1/admin/redemptions/:id/reject
// POST /api/v1/admin/redemptions/:id/reject
export const rejectRedemption = async (req: Request, res: Response) => {
  const parsedId = redemptionId.safeParse(req.params.id);

  if (!parsedId.success) return res.status(400).json({ error: "Invalid redemption identifier." });
  const parsedReason = rejectionReasonSchema.safeParse(req.body?.reason);

  if (!parsedReason.success)
    return res.status(400).json({ error: "A rejection reason of 3 to 500 characters is required." });
  const rejectionReason = parsedReason.data;
  const id = parsedId.data;
  const admin = (req as any).user;

  try {
    const result = await db.transaction(async (tx) => {
      const [redemptionRow] = await tx
        .select()
        .from(redemption)
        .where(eq(redemption.id, id))
        .for("update");

      if (!redemptionRow)
        throw { status: 404, message: "Redemption not found." };

      if (redemptionRow.status !== "pending_pickup") {
        throw { status: 409, message: "This redemption is no longer pending." };
      }

      const items = await tx
        .select()
        .from(redemptionItem)
        .where(eq(redemptionItem.redemptionId, id));

      // Restore stock for every item — the exact inverse of what createRedemption deducted.
      const rewardIds = [
        ...new Set(
          items.map((it) => it.rewardId).filter((rid): rid is string => !!rid),
        ),
      ];

      const rewardRows = rewardIds.length
        ? await tx
            .select()
            .from(reward)
            .where(inArray(reward.id, rewardIds))
            .for("update")
        : [];

      const rewardById = new Map(rewardRows.map((r) => [r.id, r]));

      for (const it of items) {
        if (!it.rewardId) continue; // reward was deleted after this redemption was created; nothing to restore it to
        const r = rewardById.get(it.rewardId);

        if (!r) continue;
        const restored = r.quantity + it.quantity;
        await tx
          .update(reward)
          .set({
            quantity: restored,
            stockStatus: computeStockStatus(restored),
          })
          .where(eq(reward.id, r.id));
      }

      // Refund points.
      await credit(tx, {
        userId: redemptionRow.userId,
        amount: redemptionRow.totalPoints,
        reason: "redemption_rejected_refund",
        referenceId: redemptionRow.id,
      });

      // Automatically save a notification after the refund.
const rewardNames = items
  .map((item) => item.title)
  .filter(Boolean)
  .join(", ");

const refundedPoints = redemptionRow.totalPoints;

await tx.insert(userNotification).values({
  id: randomUUID(),

  userId: redemptionRow.userId,

  redemptionId: redemptionRow.id,

  type: "redemption_cancelled",

  title: "Reward Redemption Cancelled",

  message:
    `Your redemption request for ${
      rewardNames || "your selected rewards"
    } has been cancelled following an administrative review.\n\n` +
    `Reason: ${rejectionReason}\n\n` +
    `${refundedPoints.toLocaleString()} Eco Points have been ` +
    `refunded to your account. Please refresh your account ` +
    `to view your updated points balance.\n\n` +
    `We sincerely apologize for the inconvenience ` +
    `and appreciate your understanding.`,

  isRead: false,
});

      const [updated] = await tx
        .update(redemption)
        .set({
          status: "cancelled",
          processedBy: admin.id,
          processedByName: admin.name,
          processedAt: new Date(),
          rejectionReason,
        })
        .where(eq(redemption.id, id))
        .returning();

      await writeAuditEvent(tx, {
        actorId: admin.id,
        actorName: admin.name ?? "",
        actorRole: admin.role ?? "",
        kind: "redemption_rejected",
        target: updated.claimCode,
        ipAddress: req.ip,
      });

      return {
        redemption: updated,
        items: items.map((it) => ({
          rewardId: it.rewardId,
          title: it.title,
          quantity: it.quantity,
          pointsPerItem: it.points,
          subtotalPoints: it.points * it.quantity,
        })),
      };
    });

    res.json(result);
  } catch (err: any) {
    if (err?.status) return res.status(err.status).json({ error: err.message });
    console.error("Failed to reject redemption:", err);
    res.status(500).json({ error: "Failed to reject redemption." });
  }
};

export const listProcessedRedemptions = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 20, 100);

    const rows = await db
      .select()
      .from(redemption)
      .where(ne(redemption.status, "pending_pickup"))
      .orderBy(desc(redemption.processedAt))
      .limit(limit);

    const userIds = [...new Set(rows.map((r) => r.userId))];

    const users = userIds.length
      ? await db.select().from(user).where(inArray(user.id, userIds))
      : [];

    const userById = new Map(users.map((u) => [u.id, u]));

    const redemptionIds = rows.map((r) => r.id);

    const items = redemptionIds.length
      ? await db
          .select()
          .from(redemptionItem)
          .where(inArray(redemptionItem.redemptionId, redemptionIds))
      : [];

    const itemsByRedemption = new Map<string, typeof items>();

    for (const it of items) {
      const list = itemsByRedemption.get(it.redemptionId) ?? [];
      list.push(it);
      itemsByRedemption.set(it.redemptionId, list);
    }

    res.json(
      rows.map((r) => ({
        id: r.id,
        claimCode: r.claimCode,
        status: r.status,
        totalPoints: r.totalPoints,
        createdAt: r.redeemedAt.toISOString(),
        processedByName: r.processedByName ?? undefined,
        rejectionReason: r.rejectionReason ?? undefined,
        memberName: userById.get(r.userId)?.name ?? "Unknown",
        items: (itemsByRedemption.get(r.id) ?? []).map((it) => ({
          rewardId: it.rewardId,
          title: it.title,
          quantity: it.quantity,
          pointsPerItem: it.points,
          subtotalPoints: it.points * it.quantity,
        })),
      })),
    );
  } catch (err) {
    console.error("Failed to fetch processed redemptions:", err);
    res.status(500).json({ error: "Failed to fetch processed redemptions." });
  }
};


export const listAllRedemptions = async (
  req: Request,
  res: Response
) => {
  const parsed = parseListQuery(listRedemptionsQuerySchema, req.query);

  if (!parsed) return res.status(400).json({ error: "Invalid redemption records query." });
  const { limit, offset, search, status, startDate, endDate } = parsed;
  const filters: (SQL | undefined)[] = [];

  if (search) {
    const pattern = containsPattern(search);
    filters.push(or(
      ilike(redemption.claimCode, pattern),
      ilike(redemption.id, pattern),
      ilike(redemption.userId, pattern),
      ilike(user.name, pattern),
      ilike(user.email, pattern),
      ilike(user.phoneNumber, pattern),
      exists(db.select({ id: redemptionItem.id }).from(redemptionItem).where(and(eq(redemptionItem.redemptionId, redemption.id), ilike(redemptionItem.title, pattern)))),
    ));
  }

  if (status) filters.push(eq(redemption.status, status));
  const { from, before } = manilaDayRange(startDate, endDate);

  if (from) filters.push(gte(redemption.redeemedAt, from));

  if (before) filters.push(lt(redemption.redeemedAt, before));

  const where = filters.length ? and(...filters) : undefined;

  try {
    const [rows, [summary]] = await Promise.all([
      db
      .select({
        id: redemption.id,
        claimCode: redemption.claimCode,
        userId: redemption.userId,
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phoneNumber,
        totalPoints: redemption.totalPoints,
        status: redemption.status,
        pickupLocation: redemption.pickupLocation,
        redeemedAt: redemption.redeemedAt,
        expiresAt: redemption.expiresAt,
        processedBy: redemption.processedBy,
        processedByName: redemption.processedByName,
        processedAt: redemption.processedAt,
        rejectionReason: redemption.rejectionReason,
      })
      .from(redemption)
      .innerJoin(user, eq(redemption.userId, user.id))
      .where(where)
      .orderBy(desc(redemption.redeemedAt), desc(redemption.id))
      .limit(limit)
      .offset(offset),
      db
        .select({
          total: count(),
          pendingClaims: sql<number>`count(*) filter (where ${redemption.status} = 'pending_pickup')`.mapWith(Number),
          totalPoints: sql<number>`coalesce(sum(${redemption.totalPoints}), 0)`.mapWith(Number),
        })
        .from(redemption)
        .innerJoin(user, eq(redemption.userId, user.id))
        .where(where),
    ]);

    const ids = rows.map((r) => r.id);

    const items = ids.length
      ? await db
          .select()
          .from(redemptionItem)
          .where(inArray(redemptionItem.redemptionId, ids))
      : [];

    const itemsByRedemption = new Map<
      string,
      typeof items
    >();

    for (const item of items) {
      const existing =
        itemsByRedemption.get(item.redemptionId) ?? [];

      existing.push(item);
      itemsByRedemption.set(item.redemptionId, existing);
    }

    const data = rows.map((r) => ({
      ...r,
      redeemedAt: r.redeemedAt.toISOString(),
      expiresAt: r.expiresAt?.toISOString() ?? null,
      processedAt: r.processedAt?.toISOString() ?? null,
      items: (itemsByRedemption.get(r.id) ?? []).map(
        (item) => ({
          id: item.id,
          rewardId: item.rewardId,
          title: item.title,
          category: item.category,
          points: item.points,
          quantity: item.quantity,
          image: item.image,
        })
      ),
    }));

    return res.status(200).json({
      data,
      ...summary,
    });
  } catch (error) {
    console.error("Failed to fetch all redemptions:", error);

    return res.status(500).json({
      error: "Failed to fetch redemption records.",
    });
  }
};
