import { Request, Response } from "express";
import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "../../lib/db";
import { CURRENT_TERMS_VERSION } from "../../lib/profile-completion";

const leaderboardEligibility = sql`
  (role IS NULL OR role NOT IN ('admin', 'moderator'))
  AND NULLIF(BTRIM(name), '') IS NOT NULL
  AND NULLIF(BTRIM(username), '') IS NOT NULL
  AND username ~ '^[a-z0-9_]{3,30}$'
  AND NULLIF(BTRIM(email), '') IS NOT NULL
  AND BTRIM(email) ~ '^[^[:space:]@]+@[^[:space:]@]+\\.[^[:space:]@]+$'
  AND LOWER(BTRIM(email)) NOT LIKE '%@phone.ecochain.internal'
  AND NULLIF(BTRIM(barangay), '') IS NOT NULL
  AND NULLIF(BTRIM(city), '') IS NOT NULL
  AND NULLIF(BTRIM(state_or_province), '') IS NOT NULL
  AND zip_code ~ '^\\d{4}$'
  AND terms_accepted_at IS NOT NULL
  AND terms_version = ${CURRENT_TERMS_VERSION}
`;

// GET /api/v1/leaderboard?offset=0&limit=50
export const getLeaderboard = async (req: Request, res: Response) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const offset = Math.max(Number(req.query.offset) || 0, 0);

    const result = await db.execute(sql`
      SELECT
        id,
        LOWER(BTRIM(username)) AS username,
        profile_visibility,
        image AS avatar,
        barangay,
        COALESCE(points_balance, 0) AS points,
        RANK() OVER (ORDER BY COALESCE(points_balance, 0) DESC) AS rank
      FROM "user"
      WHERE ${leaderboardEligibility}
      ORDER BY points DESC
      LIMIT ${limit} OFFSET ${offset}
    `);
console.log(`Leaderboard query returned ${result.rows.length} rows`);
    const currentUserId = (req as any).user?.id;
    const users = (result.rows as any[]).map((r) => {
      const isSelf = r.id === currentUserId;
      return {
      // Private rows must not expose a stable account identifier.
      id: r.profile_visibility === "private" ? `private-${randomUUID()}` : r.id,
      name: r.profile_visibility === "private" && !isSelf ? "Private User" : (r.username ?? ""),
      username: r.profile_visibility === "private" && !isSelf ? "" : (r.username ?? ""),
      barangay: r.profile_visibility === "private" ? "" : (r.barangay ?? ""),
      avatar: r.profile_visibility === "private" ? "" : (r.avatar ?? ""),
      points: Number(r.points) || 0,
      rank: Number(r.rank),
      isSelf,
      };
    });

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
          id, LOWER(BTRIM(username)) AS username, barangay, image AS avatar,
          COALESCE(points_balance, 0) AS points,
          RANK() OVER (ORDER BY COALESCE(points_balance, 0) DESC) AS rank
        FROM "user"
        WHERE ${leaderboardEligibility}
      ) ranked
      WHERE id = ${userId}
    `);

    const row = (result.rows as any[])[0];
    if (!row) return res.status(404).json({ error: "User not found." });

    res.json({
      id: row.id,
      name: row.username ?? "",
      username: row.username ?? "",
      barangay: row.barangay ?? "",
      avatar: row.avatar ?? "",
      points: Number(row.points) || 0,
      rank: Number(row.rank),
      isSelf: true,
    });
  } catch (err) {
    console.error("Failed to fetch my rank:", err);
    res.status(500).json({ error: "Failed to fetch my rank" });
  }
};
