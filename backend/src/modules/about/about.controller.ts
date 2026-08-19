import { Request, Response } from "express";
import { sql } from "drizzle-orm";
import { db } from "../../lib/db";

// GET /api/v1/about/stats
export const getAboutStats = async (req: Request, res: Response) => {
  try {
    const result = await db.execute(sql`
      SELECT
        (
          SELECT COUNT(*)::int
          FROM "user"
          WHERE role IS NULL OR role NOT IN ('admin', 'moderator')
        ) AS residents,
        (
          SELECT COUNT(*)::int
          FROM "kiosk"
        ) AS kiosks
    `);

    const row = (result.rows as any[])[0];

    res.json({
      residents: Number(row?.residents) || 0,
      kiosks: Number(row?.kiosks) || 0,
    });
  } catch (err) {
    console.error("Failed to fetch about stats:", err);
    res.status(500).json({ error: "Failed to fetch about stats" });
  }
};