import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { eq, and, inArray, desc } from "drizzle-orm";
import { db } from "../../lib/db";
import { cartItem, reward, redemption, redemptionItem, pointsTransaction, user } from "../../lib/schema";
import { computeStockStatus } from "../rewards/rewards.controller";

function getUserId(req: Request): string {
  return (req as any).user.id;
}

function generateClaimCode(length = 6): string {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < length; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

const PICKUP_LOCATION = "CEMO Facility Redemption Counter";
const EXPIRY_DAYS = 3;

export const createRedemption = async (req: Request, res: Response) => {
  const userId = getUserId(req);
  const rawItems = req.body.items as { rewardId: string; quantity: number }[] | undefined;

  if (!Array.isArray(rawItems) || rawItems.length === 0)
    return res.status(400).json({ error: "No items to redeem." });

  const requested = new Map<string, number>();
  for (const it of rawItems) {
    const rewardId = String(it?.rewardId || "");
    const quantity = Number(it?.quantity);
    if (!rewardId || !Number.isInteger(quantity) || quantity <= 0 || quantity > 99) {
      return res.status(400).json({ error: "Each item needs a valid rewardId and quantity." });
    }
    requested.set(rewardId, (requested.get(rewardId) ?? 0) + quantity);
  }
  const rewardIds = [...requested.keys()];

  try {
    const result = await db.transaction(async (tx) => {
      // Lock the user row so two concurrent redemptions can't both pass the balance check.
      const [userRow] = await tx.select().from(user).where(eq(user.id, userId)).for("update");
      if (!userRow) throw { status: 404, message: "User not found." };

      // Lock the reward rows so two concurrent redemptions can't oversell stock.
      const rewardRows = await tx.select().from(reward).where(inArray(reward.id, rewardIds)).for("update");
      const rewardById = new Map(rewardRows.map((r) => [r.id, r]));

      let totalPoints = 0;
      for (const [rewardId, quantity] of requested) {
        const r = rewardById.get(rewardId);
        if (!r) throw { status: 404, message: "One of the rewards no longer exists." };
        if (r.status !== "Active") throw { status: 400, message: `${r.title} is no longer available.` };
        if (r.quantity < quantity) throw { status: 400, message: `Not enough stock for ${r.title}.` };
        totalPoints += r.points * quantity;
      }

      const currentBalance = userRow.pointsBalance ?? 0;
      if (currentBalance < totalPoints) throw { status: 400, message: "Insufficient points." };

      const redemptionId = randomUUID();
      const claimCode = generateClaimCode();
      const now = new Date();
      const expiresAt = new Date(now);
      expiresAt.setDate(expiresAt.getDate() + EXPIRY_DAYS);

      await tx.insert(redemption).values({
        id: redemptionId,
        userId,
        claimCode,
        totalPoints,
        status: "pending_pickup",
        pickupLocation: PICKUP_LOCATION,
        redeemedAt: now,
        expiresAt,
      });

      const items: { id: string; title: string; points: number; category: string | null; image: string | null; quantity: number }[] = [];

      for (const [rewardId, quantity] of requested) {
        const r = rewardById.get(rewardId)!;

        await tx.insert(redemptionItem).values({
          id: randomUUID(),
          redemptionId,
          rewardId: r.id,
          title: r.title,
          points: r.points,
          category: r.category,
          image: r.image || null,
          quantity,
        });

        const remainingStock = r.quantity - quantity;
        await tx
          .update(reward)
          .set({ quantity: remainingStock, stockStatus: computeStockStatus(remainingStock) })
          .where(eq(reward.id, r.id));

        items.push({ id: r.id, title: r.title, points: r.points, category: r.category, image: r.image || null, quantity });
      }

      await tx.update(user).set({ pointsBalance: currentBalance - totalPoints }).where(eq(user.id, userId));

      await tx.insert(pointsTransaction).values({
        id: randomUUID(),
        userId,
        amount: -totalPoints,
        reason: "redemption",
        referenceId: redemptionId,
      });

      // Whether these came from the cart or a direct Buy Now, drop them from
      // the cart so it stays consistent with what was actually redeemed.
      await tx.delete(cartItem).where(and(eq(cartItem.userId, userId), inArray(cartItem.rewardId, rewardIds)));

      return {
        id: redemptionId,
        claimCode,
        qrValue: claimCode,
        status: "pending_pickup" as const,
        redeemedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
        pickupLocation: PICKUP_LOCATION,
        totalPoints,
        remainingPoints: currentBalance - totalPoints,
        items,
      };
    });

    res.status(201).json(result);
  } catch (err: any) {
    if (err?.status) return res.status(err.status).json({ error: err.message });
    console.error("Failed to create redemption:", err);
    res.status(500).json({ error: "Failed to process redemption." });
  }
};

export const listRedemptions = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const redemptions = await db
      .select()
      .from(redemption)
      .where(eq(redemption.userId, userId))
      .orderBy(desc(redemption.redeemedAt));

    const ids = redemptions.map((r) => r.id);
    const items = ids.length
      ? await db.select().from(redemptionItem).where(inArray(redemptionItem.redemptionId, ids))
      : [];

    const itemsByRedemption = new Map<string, typeof items>();
    for (const it of items) {
      const list = itemsByRedemption.get(it.redemptionId) ?? [];
      list.push(it);
      itemsByRedemption.set(it.redemptionId, list);
    }

    res.json(
      redemptions.map((r) => ({
        id: r.id,
        claimCode: r.claimCode,
        qrValue: r.claimCode,
        status: r.status,
        redeemedAt: r.redeemedAt.toISOString(),
        expiresAt: r.expiresAt ? r.expiresAt.toISOString() : undefined,
        pickupLocation: r.pickupLocation ?? undefined,
        totalPoints: r.totalPoints,
        items: (itemsByRedemption.get(r.id) ?? []).map((it) => ({
          id: it.rewardId ?? it.id,
          title: it.title,
          points: it.points,
          category: it.category,
          image: it.image ?? undefined,
          quantity: it.quantity,
        })),
      }))
    );
  } catch (err) {
    console.error("Failed to fetch redemption history:", err);
    res.status(500).json({ error: "Failed to fetch redemption history" });
  }
};