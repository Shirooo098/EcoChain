import { Request, Response } from "express";
import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";
import { z } from "zod";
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

const paginationInteger = z
  .string()
  .regex(/^\d+$/)
  .transform(Number)
  .refine(Number.isSafeInteger);

const leaderboardQuery = z.object({
  offset: paginationInteger.optional().default(0),
  limit: paginationInteger.refine((value) => value >= 1 && value <= 200).optional().default(50),
});

const projectLeaderboardUser = (row: any, currentUserId: string | undefined, revealPrivate: boolean) => {
  const isSelf = row.id === currentUserId;

  if (revealPrivate || row.profile_visibility !== "private") {
    return { id: row.id, name: row.username ?? "", username: row.username ?? "", barangay: row.barangay ?? "", avatar: row.avatar ?? "" };
  }

  return {
    id: `private-${randomUUID()}`,
    name: isSelf ? (row.username ?? "") : "Private User",
    username: isSelf ? (row.username ?? "") : "",
    barangay: "",
    avatar: "",
  };
};

const listLeaderboard = async (req: Request, res: Response, governance: boolean) => {
  try {
    const parsedQuery = leaderboardQuery.safeParse(req.query);

    if (!parsedQuery.success) {
      res.status(400).json({ error: "Invalid leaderboard query.", code: "INVALID_LEADERBOARD_QUERY" });

      return;
    }

    const { limit, offset } = parsedQuery.data;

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
      ORDER BY points DESC, LOWER(BTRIM(username)) ASC, id ASC
      LIMIT ${limit + 1} OFFSET ${offset}
    `);

    const currentUserId = (req as any).user?.id;
    const role = (req as any).user?.role;
    const rows = (result.rows as any[]).slice(0, limit);

    const users = rows.map((r) => {
      const isSelf = r.id === currentUserId;
      const projection = projectLeaderboardUser(r, currentUserId, governance && role === "admin");

      return {
      ...projection,
      points: Number(r.points) || 0,
      rank: Number(r.rank),
      isSelf,
      };
    });

    res.json({ users, hasMore: (result.rows as any[]).length > limit });
  } catch (err) {
    console.error("Failed to fetch leaderboard:", err);
    res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
};

// GET /api/v1/leaderboard?offset=0&limit=50
export const getLeaderboard = (req: Request, res: Response) =>
  listLeaderboard(req, res, false);

// GET /api/v1/admin/leaderboard?offset=0&limit=50
export const getAdminLeaderboard = (req: Request, res: Response) =>
  listLeaderboard(req, res, true);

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
