import { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto";
import { and, eq, asc, desc, gt } from "drizzle-orm";
import { db } from "../../lib/db";
import { reward } from "../../lib/schema";
import cloudinary from "../../lib/cloudinary";
import { z } from "zod";

const rewardFields = z.object({
  title: z.string().trim().min(1, "Reward name is required.").max(100),
  category: z.string().trim().min(1, "Category is required.").max(50),
  points: z.coerce.number().int().positive("Points must be a positive number."),
  quantity: z.coerce.number().int().nonnegative("Quantity must be a whole number, 0 or more."),
  description: z.string().trim().max(500).optional().default(""),
  status: z.enum(["Active", "Draft"]).default("Draft"),
});

const rewardUpdateFields = rewardFields.partial().extend({
  removeImage: z.enum(["true", "false"]).optional(),
}).strict();

const rewardId = z.string().uuid();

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

export const listAvailableRewards = async (_req: Request, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(reward)
      .where(and(eq(reward.status, "Active"), gt(reward.quantity, 0)))
      .orderBy(asc(reward.sortOrder), desc(reward.createdAt));

    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch available rewards:", err);
    res.status(500).json({ error: "Failed to fetch rewards" });
  }
};

export const createReward = async (req: Request, res: Response) => {
  try {
    const parsed = rewardFields.safeParse(req.body);

    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid reward." });
    const { title, category, description, points, quantity, status } = parsed.data;

    const id = randomUUID();
    let imageUrl = "";

    if (req.file) {
      imageUrl = await uploadRewardImage(req.file.buffer, id);
    }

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
    const idResult = rewardId.safeParse(req.params.id);

    if (!idResult.success) return res.status(400).json({ error: "Invalid reward identifier." });
    const id = idResult.data;
    const [existing] = await db.select().from(reward).where(eq(reward.id, id)).limit(1);

    if (!existing) return res.status(404).json({ error: "Reward not found" });

    const parsed = rewardUpdateFields.safeParse(req.body ?? {});

    if (!parsed.success) return res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid reward update." });
    const { removeImage, quantity, ...fields } = parsed.data;
    const updates: Partial<typeof reward.$inferInsert> = { ...fields };

    if (quantity !== undefined) {
      updates.quantity = quantity;
      updates.stockStatus = computeStockStatus(quantity);
    }

    if (removeImage === "true") updates.image = "";

    if (req.file) {
      updates.image = await uploadRewardImage(req.file.buffer, id);
    }

    if (!Object.keys(updates).length)
      return res.status(400).json({ error: "No reward changes supplied." });

    const [updated] = await db.update(reward).set(updates).where(eq(reward.id, id)).returning();
    res.json(updated);
  } catch (err) {
    console.error("Failed to update reward:", err);
    res.status(500).json({ error: "Failed to update reward" });
  }
};

export const reorderRewards = async (req: Request, res: Response) => {
  try {
    const parsed = z.object({ orderedIds: z.array(z.string().min(1)).min(1) }).refine((v) => new Set(v.orderedIds).size === v.orderedIds.length).safeParse(req.body);

    if (!parsed.success) return res.status(400).json({ error: "orderedIds must be an array of IDs" });
    const { orderedIds } = parsed.data;
    const invalidId = orderedIds.find((id) => !rewardId.safeParse(id).success);

    if (invalidId) return res.status(400).json({ error: "orderedIds contains an invalid identifier" });
    const existing = await db.select({ id: reward.id }).from(reward);

    if (orderedIds.length !== existing.length || orderedIds.some((id) => !existing.some((row) => row.id === id))) return res.status(400).json({ error: "orderedIds must contain every reward exactly once" });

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
    const idResult = rewardId.safeParse(req.params.id);

    if (!idResult.success) return res.status(400).json({ error: "Invalid reward identifier." });
    const id = idResult.data;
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

  if (err?.message === "Only image files are allowed") return res.status(400).json({ error: "Image must be JPEG, PNG, or WebP." });

  if (err) {
    console.error("Rewards route error:", err);

    return res.status(500).json({ error: "Request failed" });
  }

  _next();
};
