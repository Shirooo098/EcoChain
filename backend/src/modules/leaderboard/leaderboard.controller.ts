import { Request, Response } from "express";
import { sql } from "drizzle-orm";
import { db } from "../../lib/db";

// GET /api/v1/leaderboard?offset=0&limit=50
export const getLeaderboard = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    // profile_visibility = 'private' is the single opt-out: excludes the
    // user from the leaderboard entirely. Anyone left in (public or
    // community) shares their barangay automatically — no separate toggle.
    const result = await db.execute(sql`
      SELECT
        id, name, barangay, image AS avatar,
        COALESCE(points_balance, 0) AS points,
        RANK() OVER (ORDER BY COALESCE(points_balance, 0) DESC) AS rank
      FROM "user"
      WHERE (role IS NULL OR role NOT IN ('admin', 'moderator'))
        AND profile_visibility != 'private'
      ORDER BY points DESC
      LIMIT ${limit} OFFSET ${offset}
    `);

    const users = (result.rows as any[]).map((r) => ({
      id: r.id,
      name: r.name,
      barangay: r.barangay ?? "",
      avatar: r.avatar ?? "",
      points: Number(r.points) || 0,
      rank: Number(r.rank),
    }));

    res.json({ users, hasMore: users.length === limit });
  } catch (err) {
    console.error("Failed to fetch leaderboard:", err);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
};

// GET /api/v1/leaderboard/me
export const getMyRank = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.id;

    const result = await db.execute(sql`
      SELECT * FROM (
        SELECT
          id, name, barangay, image AS avatar,
          COALESCE(points_balance, 0) AS points,
          RANK() OVER (ORDER BY COALESCE(points_balance, 0) DESC) AS rank
        FROM "user"
        WHERE (role IS NULL OR role NOT IN ('admin', 'moderator'))
          AND profile_visibility != 'private'
      ) ranked
      WHERE id = ${userId}
    `);

    const row = (result.rows as any[])[0];
    if (!row) return res.status(404).json({ error: "User not found." });

    res.json({
      id: row.id,
      name: row.name,
      barangay: row.barangay ?? "",
      avatar: row.avatar ?? "",
      points: Number(row.points) || 0,
      rank: Number(row.rank),
    });
  } catch (err) {
    console.error("Failed to fetch my rank:", err);
    res.status(500).json({ error: "Failed to fetch my rank" });
  }
};