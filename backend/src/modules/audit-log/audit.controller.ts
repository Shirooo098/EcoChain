import { and, desc, eq, ilike, or } from "drizzle-orm";
import { Request, Response } from "express";
import { db } from "../../lib/db";
import { auditLog } from "../../lib/schema";
import { z } from "zod";

const actionTypes = z.enum(["update", "delete", "kiosk_quarantine"]);
const integerQuery = z.string().regex(/^(0|[1-9][0-9]*)$/);
const MAX_OFFSET = 1_000_000;

const querySchema = z.object({
  limit: integerQuery.transform(Number).pipe(z.number().min(1).max(100)).default(50),
  offset: integerQuery.transform(Number).refine((value) => Number.isSafeInteger(value) && value <= MAX_OFFSET).default(0),
  search: z.string().trim().max(100).optional(),
  actionType: actionTypes.optional(),
  role: z.enum(["admin", "moderator"]).optional(),
}).strict();

export async function getAuditLog(req: Request, res: Response) {
  if (Object.values(req.query).some((value) => Array.isArray(value)))
    return void res.status(400).json({ error: "Invalid audit log query." });
  const parsed = querySchema.safeParse(req.query);

  if (!parsed.success)
    return void res.status(400).json({ error: "Invalid audit log query." });
  const { limit, offset, search, actionType, role } = parsed.data;
  const filters = [];

  if (search) {
    const pattern = `%${search}%`;
    filters.push(
      or(
        ilike(auditLog.actorName, pattern),
        ilike(auditLog.action, pattern),
        ilike(auditLog.target, pattern),
      ),
    );
  }

  if (actionType) filters.push(eq(auditLog.actionType, actionType));

  if (role) filters.push(eq(auditLog.actorRole, role));

  try {
    const rows = await db
      .select()
      .from(auditLog)
      .where(filters.length ? and(...filters) : undefined)
      .orderBy(desc(auditLog.createdAt), desc(auditLog.id))
      .limit(limit + 1)
      .offset(offset);

    const hasMore = rows.length > limit;
    const visible = rows.slice(0, limit);
    res.json({
      success: true,
      hasMore,
      entries: visible.map((entry) => ({
        id: entry.id,
        timestamp: entry.createdAt.toLocaleString("en-US", {
          year: "numeric", month: "2-digit", day: "2-digit",
          hour: "numeric", minute: "2-digit",
        }),
        actor: { name: entry.actorName, role: entry.actorRole },
        actionType: entry.actionType,
        action: entry.action,
        target: entry.target,
        ipAddress: req.user.role === "admin" ? entry.ipAddress : null,
      })),
    });
  } catch {
    console.error("Failed to fetch audit log");
    res.status(500).json({ error: "Failed to fetch audit log" });
  }
}
