import { randomUUID } from "crypto";
import { Request, Response } from "express";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "../../lib/db";
import { user } from "../../lib/schema";

export async function getOrCreateUserReusableDepositPass(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.user?.id;

  if (!userId) return void res.status(401).json({ error: "Unauthorized" });

  try {
    const [existing] = await db
      .select({ depositPassId: user.depositPassId })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (!existing)
      return void res.status(404).json({ error: "User not found." });

    if (existing.depositPassId)
      return void res.status(200).json({ depositPass: existing.depositPassId });

    const [created] = await db
      .update(user)
      .set({ depositPassId: randomUUID() })
      .where(and(eq(user.id, userId), isNull(user.depositPassId)))
      .returning({ depositPassId: user.depositPassId });

    if (created?.depositPassId)
      return void res.status(200).json({ depositPass: created.depositPassId });

    const [concurrent] = await db
      .select({ depositPassId: user.depositPassId })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (!concurrent?.depositPassId)
      return void res
        .status(500)
        .json({ error: "Unable to provision deposit pass." });

    res.status(200).json({ depositPass: concurrent.depositPassId });
  } catch {
    res.status(500).json({ error: "Unable to provision deposit pass." });
  }
}

export async function resetUserReusableDepositPass(
  req: Request,
  res: Response,
): Promise<void> {
  const userId = req.user?.id;

  if (!userId) return void res.status(401).json({ error: "Unauthorized" });

  try {
    const [updated] = await db
      .update(user)
      .set({ depositPassId: randomUUID() })
      .where(eq(user.id, userId))
      .returning({ depositPassId: user.depositPassId });

    if (!updated?.depositPassId)
      return void res.status(404).json({ error: "User not found." });

    res.status(200).json({ depositPass: updated.depositPassId });
  } catch {
    res.status(500).json({ error: "Unable to reset deposit pass." });
  }
}
