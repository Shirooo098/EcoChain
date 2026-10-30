import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { user } from "../../lib/schema";

export const getPointsBalance = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const [row] = await db
      .select({ pointsBalance: user.pointsBalance })
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (!row) return res.status(404).json({ error: "User not found." });
    res.json({ balance: row.pointsBalance ?? 0 });
  } catch (err) {
    console.error("Failed to fetch points balance:", err);
    res.status(500).json({ error: "Failed to fetch points balance" });
  }
};