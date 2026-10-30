import { Request, Response } from "express";
import { sql } from "drizzle-orm";
import { db } from "../../lib/db";

const VALID_VISIBILITY = ["public", "community", "private"];

// GET /api/v1/privacy-settings
export const getPrivacySettings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const result = await db.execute(sql`
      SELECT profile_visibility
      FROM "user"
      WHERE id = ${userId}
    `);

    const row = (result.rows as any[])[0];

    if (!row) return res.status(404).json({ error: "User not found." });

    res.json({ visibility: row.profile_visibility });
  } catch (err) {
    console.error("Failed to fetch privacy settings:", err);
    res.status(500).json({ error: "Failed to fetch privacy settings" });
  }
};

// PATCH /api/v1/privacy-settings
// Body: { visibility }
export const updatePrivacySettings = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;
    const { visibility } = req.body ?? {};

    if (!VALID_VISIBILITY.includes(visibility)) {
      return res.status(400).json({ error: "Invalid visibility value." });
    }

    await db.execute(sql`
      UPDATE "user"
      SET profile_visibility = ${visibility}
      WHERE id = ${userId}
    `);

    res.json({ success: true });
  } catch (err) {
    console.error("Failed to update privacy settings:", err);
    res.status(500).json({ error: "Failed to update privacy settings" });
  }
};