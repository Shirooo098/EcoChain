import { and, count, desc, eq, ilike, or } from "drizzle-orm";
import { Request, Response } from "express";
import { db } from "../../lib/db";
import { auditLog } from "../../lib/schema";
import { containsPattern, parseListQuery } from "../../lib/list-query";
import { auditLogQuerySchema } from "./audit.rules";

export async function getAuditLog(req: Request, res: Response) {
  const parsed = parseListQuery(auditLogQuerySchema, req.query);

  if (!parsed)
    return void res.status(400).json({ error: "Invalid audit log query." });
  const { limit, offset, search, actionType, role } = parsed;
  const filters = [];

  if (search) {
    const pattern = containsPattern(search);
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
    const where = filters.length ? and(...filters) : undefined;

    const [rows, [{ total }]] = await Promise.all([
      db
        .select()
        .from(auditLog)
        .where(where)
        .orderBy(desc(auditLog.createdAt), desc(auditLog.id))
        .limit(limit + 1)
        .offset(offset),
      db.select({ total: count() }).from(auditLog).where(where),
    ]);

    const hasMore = rows.length > limit;
    const visible = rows.slice(0, limit);
    res.json({
      success: true,
      hasMore,
      total,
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
