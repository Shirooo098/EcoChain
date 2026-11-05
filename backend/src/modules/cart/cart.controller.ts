import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { eq, and } from "drizzle-orm";
import { db } from "../../lib/db";
import { cartItem, reward } from "../../lib/schema";

function getUserId(req: Request): string {
  return (req as any).user.id;
}

async function getCartRows(userId: string) {
  return db
    .select({ cartItem, reward })
    .from(cartItem)
    .innerJoin(reward, eq(cartItem.rewardId, reward.id))
    .where(eq(cartItem.userId, userId));
}

function serializeCartRow(row: { cartItem: typeof cartItem.$inferSelect; reward: typeof reward.$inferSelect }) {
  return {
    id: row.reward.id,
    title: row.reward.title,
    points: row.reward.points,
    description: row.reward.description || undefined,
    image: row.reward.image || undefined,
    category: row.reward.category,
    stock: row.reward.quantity,
    stockStatus: row.reward.stockStatus,
    quantity: row.cartItem.quantity,
  };
}

export const getCart = async (req: Request, res: Response) => {
  try {
    const rows = await getCartRows(getUserId(req));
    res.json(rows.map(serializeCartRow));
  } catch (err) {
    console.error("Failed to fetch cart:", err);
    res.status(500).json({ error: "Failed to fetch cart" });
  }
};

export const addCartItem = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const rewardId = String(req.body.rewardId || "");
    const requestedQty = Number(req.body.quantity ?? 1);

    if (!rewardId) return res.status(400).json({ error: "rewardId is required." });

    if (!Number.isInteger(requestedQty) || requestedQty <= 0)
      return res.status(400).json({ error: "quantity must be a positive whole number." });

    const [rewardRow] = await db.select().from(reward).where(eq(reward.id, rewardId)).limit(1);

    if (!rewardRow) return res.status(404).json({ error: "Reward not found." });

    if (rewardRow.status !== "Active") return res.status(400).json({ error: "Reward is not available." });

    if (rewardRow.stockStatus === "Out of Stock")
      return res.status(400).json({ error: "Reward is out of stock." });

    const [existing] = await db
      .select()
      .from(cartItem)
      .where(and(eq(cartItem.userId, userId), eq(cartItem.rewardId, rewardId)))
      .limit(1);

    const newQuantity = (existing?.quantity ?? 0) + requestedQty;

    if (newQuantity > rewardRow.quantity)
      return res.status(400).json({ error: `Only ${rewardRow.quantity} left in stock.` });

    if (existing) {
      await db.update(cartItem).set({ quantity: newQuantity }).where(eq(cartItem.id, existing.id));
    } else {
      await db.insert(cartItem).values({ id: randomUUID(), userId, rewardId, quantity: newQuantity });
    }

    res.status(201).json((await getCartRows(userId)).map(serializeCartRow));
  } catch (err) {
    console.error("Failed to add cart item:", err);
    res.status(500).json({ error: "Failed to add cart item" });
  }
};

export const updateCartItem = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const rewardId = req.params.rewardId as string;
    const quantity = Number(req.body.quantity);

    if (!Number.isInteger(quantity) || quantity <= 0)
      return res.status(400).json({ error: "quantity must be a positive whole number." });

    const [existing] = await db
      .select()
      .from(cartItem)
      .where(and(eq(cartItem.userId, userId), eq(cartItem.rewardId, rewardId)))
      .limit(1);

    if (!existing) return res.status(404).json({ error: "Item not in cart." });

    const [rewardRow] = await db.select().from(reward).where(eq(reward.id, rewardId)).limit(1);

    if (!rewardRow) return res.status(404).json({ error: "Reward not found." });

    if (quantity > rewardRow.quantity)
      return res.status(400).json({ error: `Only ${rewardRow.quantity} left in stock.` });

    await db.update(cartItem).set({ quantity }).where(eq(cartItem.id, existing.id));

    res.json((await getCartRows(userId)).map(serializeCartRow));
  } catch (err) {
    console.error("Failed to update cart item:", err);
    res.status(500).json({ error: "Failed to update cart item" });
  }
};

export const removeCartItem = async (req: Request, res: Response) => {
  try {
    const userId = getUserId(req);
    const rewardId = req.params.rewardId as string;
    await db.delete(cartItem).where(and(eq(cartItem.userId, userId), eq(cartItem.rewardId, rewardId)));
    res.json((await getCartRows(userId)).map(serializeCartRow));
  } catch (err) {
    console.error("Failed to remove cart item:", err);
    res.status(500).json({ error: "Failed to remove cart item" });
  }
};