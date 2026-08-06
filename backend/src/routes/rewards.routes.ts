import { Router, Request, Response, NextFunction } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import { eq, asc, desc } from "drizzle-orm";
import { db } from "../lib/db";
import { reward } from "../lib/schema";
import cloudinary from "../lib/cloudinary";
import { auth } from "../lib/auth";
import { fromNodeHeaders } from "better-auth/node";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed"));
    }
    cb(null, true);
  },
});

async function requireSession(req: Request, res: Response, next: NextFunction) {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session) return res.status(401).json({ error: "Unauthorized" });
    (req as any).session = session;
    next();
  } catch (err) {
    console.error("Session check failed:", err);
    return res.status(500).json({ error: "Session check failed" });
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const role = (req as any).session?.user?.role;
  if (role !== "admin" && role !== "moderator") {
    return res.status(403).json({ error: "Admin access required" });
  }
  next();
}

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

function computeStockStatus(quantity: number): "In Stock" | "Limited Stock" | "Out of Stock" {
  if (quantity <= 0) return "Out of Stock";
  if (quantity < 5) return "Limited Stock";
  return "In Stock";
}

// GET /api/v1/rewards — catalog, any signed-in user (web admin AND mobile app)
router.get("/", requireSession, async (_req, res) => {
  try {
    const rows = await db.select().from(reward).orderBy(asc(reward.sortOrder), desc(reward.createdAt));
    res.json(rows);
  } catch (err) {
    console.error("Failed to fetch rewards:", err);
    res.status(500).json({ error: "Failed to fetch rewards" });
  }
});

// POST /api/v1/rewards — create (admin only)
router.post("/", requireSession, requireAdmin, upload.single("image"), async (req, res) => {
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
});

// PATCH /api/v1/rewards/:id — update (admin only)
// PATCH /api/v1/rewards/:id — update (admin only)
router.patch("/:id", requireSession, requireAdmin, upload.single("image"), async (req, res) => {
  try {
    const id = req.params.id as string; // ← was: const { id } = req.params;
    const [existing] = await db.select().from(reward).where(eq(reward.id, id)).limit(1);
    if (!existing) return res.status(404).json({ error: "Reward not found" });

    const updates: Partial<typeof reward.$inferInsert> = {};

    if (req.body.title !== undefined) updates.title = req.body.title.trim();
    if (req.body.category !== undefined) updates.category = req.body.category.trim();
    if (req.body.description !== undefined) updates.description = req.body.description.trim();
    if (req.body.status !== undefined) updates.status = req.body.status === "Active" ? "Active" : "Draft";
    if (req.body.quantity !== undefined) {
  const quantity = Number(req.body.quantity);
  if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity))
    return res.status(400).json({ error: "Quantity must be a whole number, 0 or more." });
  updates.quantity = quantity;
  updates.stockStatus = computeStockStatus(quantity); // ← new line
}
    if (req.body.quantity !== undefined) {
      const quantity = Number(req.body.quantity);
      if (!Number.isFinite(quantity) || quantity < 0 || !Number.isInteger(quantity))
        return res.status(400).json({ error: "Quantity must be a whole number, 0 or more." });
      updates.quantity = quantity;
    }
    if (req.body.removeImage === "true") updates.image = "";
    if (req.file) updates.image = await uploadRewardImage(req.file.buffer, id);

    const [updated] = await db.update(reward).set(updates).where(eq(reward.id, id)).returning();
    res.json(updated);
  } catch (err) {
    console.error("Failed to update reward:", err);
    res.status(500).json({ error: "Failed to update reward" });
  }
});

// PATCH /api/v1/rewards/reorder/bulk — drag-reorder (admin only)
router.patch("/reorder/bulk", requireSession, requireAdmin, async (req, res) => {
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
});

// DELETE /api/v1/rewards/:id — delete (admin only)
router.delete("/:id", requireSession, requireAdmin, async (req, res) => {
  try {
    const id = req.params.id as string; // ← was: eq(reward.id, req.params.id) inline
    const [deleted] = await db.delete(reward).where(eq(reward.id, id)).returning();
    if (!deleted) return res.status(404).json({ error: "Reward not found" });
    res.json({ success: true });
  } catch (err) {
    console.error("Failed to delete reward:", err);
    res.status(500).json({ error: "Failed to delete reward" });
  }
});

router.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof multer.MulterError) return res.status(400).json({ error: err.message });
  if (err) {
    console.error("Rewards route error:", err);
    return res.status(500).json({ error: err.message || "Request failed" });
  }
  _next();
});

export default router;