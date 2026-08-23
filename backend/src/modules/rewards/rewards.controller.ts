import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";
import { eq, asc, desc } from "drizzle-orm";
import { db } from "../../lib/db";
import { reward } from "../../lib/schema";
import cloudinary from "../../lib/cloudinary";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function uploadRewardImage(buffer: Buffer, rewardId: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "ecochain/rewards", public_id: `reward_${rewardId}`, overwrite: true, resource_type: "image" },
      (err, result) => {
        if (err || !result) return reject(err || new Error("Cloudinary upload returned no result"));
        resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });
}

export function computeStockStatus(quantity: number): "In Stock" | "Limited Stock" | "Out of Stock" {
  if (quantity <= 0) return "Out of Stock";
  if (quantity < 5) return "Limited Stock";
  return "In Stock";
}

// ─── Controllers ─────────────────────────────────────────────────────────────

export const listRewards = async (_req: Request, res: Response) => {
  try {
    const rows = await db.select().from(reward).orderBy(asc(reward.sortOrder), desc(reward.createdAt));
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch rewards:", err);
    res.status(500).json({ error: "Failed to fetch rewards" });
  }
};

export const createReward = async (req: Request, res: Response) => {
  try {
    const { title, category, description } = req.body;
    const points = Number(req.body.points);
    const quantity = Number(req.body.quantity);
    const status = req.body.status === "Active" ? "Active" : "Draft";

    if (!title?.trim()) return res.status(400).json({ error: "Reward name is required." });
    if (!category?.trim()) return res.status(400).json({ error: "Category is required." });
    if (!Number.isFinite(points) || points <= 0)
      return res.status(400).json({ error: "Points must be a positive number." });
    if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity))
      return res.status(400).json({ error: "Quantity must be a whole number, 0 or more." });

    const id = randomUUID();
    let imageUrl = "";
    if (req.file) imageUrl = await uploadRewardImage(req.file.buffer, id);

    const [created] = await db
      .insert(reward)
      .values({
        id,
        title: title.trim(),
        category: category.trim(),
        points,
        quantity,
        status,
        stockStatus: computeStockStatus(quantity),
        description: (description || "").trim(),
        image: imageUrl,
        sortOrder: Math.floor(Date.now() / 1000),
      })
      .returning();

    res.status(201).json(created);
  } catch (err) {
    console.error("Failed to create reward:", err);
    res.status(500).json({ error: "Failed to create reward" });
  }
};

export const updateReward = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const [existing] = await db.select().from(reward).where(eq(reward.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Reward not found" });

    const updates: Partial<typeof reward.$inferInsert> = {};

    if (req.body.title !== undefined) updates.title = req.body.title.trim();
    if (req.body.category !== undefined) updates.category = req.body.category.trim();
    if (req.body.title !== undefined) updates.title = req.body.title.trim();
if (req.body.category !== undefined) updates.category = req.body.category.trim();
if (req.body.points !== undefined) {
  const points = Number(req.body.points);
  if (!Number.isFinite(points) || points <= 0)
    return res.status(400).json({ error: "Points must be a positive number." });
  updates.points = points;
}
if (req.body.description !== undefined) updates.description = req.body.description.trim();
    if (req.body.description !== undefined) updates.description = req.body.description.trim();
    if (req.body.status !== undefined) updates.status = req.body.status === "Active" ? "Active" : "Draft";
    if (req.body.quantity !== undefined) {
      const quantity = Number(req.body.quantity);
      if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity))
        return res.status(400).json({ error: "Quantity must be a whole number, 0 or more." });
      updates.quantity = quantity;
      updates.stockStatus = computeStockStatus(quantity);
    }
    if (req.body.removeImage === "true") updates.image = "";
    if (req.file) updates.image = await uploadRewardImage(req.file.buffer, id);

    const [updated] = await db.update(reward).set(updates).where(eq(reward.id, id)).returning();
    res.json(updated);
  } catch (err) {
    console.error("Failed to update reward:", err);
    res.status(500).json({ error: "Failed to update reward" });
  }
};

export const reorderRewards = async (req: Request, res: Response) => {
  try {
    const { orderedIds } = req.body as { orderedIds: string[] };
    if (!Array.isArray(orderedIds)) return res.status(400).json({ error: "orderedIds must be an array" });

    await Promise.all(
      orderedIds.map((id, index) => db.update(reward).set({ sortOrder: index }).where(eq(reward.id, id)))
    );

    res.json({ success: true });
  } catch (err) {
    console.error("Failed to reorder rewards:", err);
    res.status(500).json({ error: "Failed to reorder rewards" });
  }
};

export const deleteReward = async (req: Request, res: Response) => {
  try {
    const id = req.params.id as string;
    const [deleted] = await db.delete(reward).where(eq(reward.id, id)).returning();
    if (!deleted) return res.status(404).json({ error: "Reward not found" });
    res.json({ success: true });
  } catch (err) {
    console.error("Failed to delete reward:", err);
    res.status(500).json({ error: "Failed to delete reward" });
  }
};

// ─── Multer Error Handler ─────────────────────────────────────────────────────

import multer from "multer";

export const rewardsErrorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.message });
  if (err) {
    console.error("Rewards route error:", err);
    return res.status(500).json({ error: err.message || "Request failed" });
  }
  _next();
};
