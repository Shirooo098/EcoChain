import { Request, Response } from "express";
import { and, count, desc, eq, ilike, inArray, or, type SQL } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "../../lib/db";
import { uploadImage } from "../../lib/cloudinary";
import { supportTicket, user, userNotification } from "../../lib/schema";
import { writeAuditEvent } from "../audit-log/audit.persistence";
import {
  ACTIVE_STATUSES,
  OPEN_TICKET_CAP,
  canSubmitTicket,
  listTicketsQuerySchema,
  notificationFor,
  submitTicketSchema,
  type TicketStatus,
  ticketStatusCounts,
  updateStatusSchema,
} from "./support.rules";
import { containsPattern, parseListQuery } from "../../lib/list-query";

type TicketRow = typeof supportTicket.$inferSelect;

function serializeTicket(row: TicketRow) {
  return {
    id: row.id,
    problemType: row.problemType,
    message: row.message,
    status: row.status,
    attachmentUrl: row.attachmentUrl,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    resolvedAt: row.resolvedAt?.toISOString() ?? null,
  };
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

async function insertTicketNotification(tx: Tx, ticket: TicketRow, prev: TicketStatus | null) {
  const notification = notificationFor(prev, ticket.status, ticket.problemType);

  if (!notification) return;
  await tx.insert(userNotification).values({
    id: randomUUID(),
    userId: ticket.userId,
    supportTicketId: ticket.id,
    ...notification,
  });
}

// POST /api/v1/user/support
export const submitTicket = async (req: Request, res: Response) => {
  const parsed = submitTicketSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: "Choose a problem type and describe the problem (up to 2000 characters)." });
  }

  try {
    const userId = req.user.id;

    // shortcut: count-then-insert can let two simultaneous submits exceed the cap by one; add a row lock if abuse shows up.
    const [{ active }] = await db
      .select({ active: count() })
      .from(supportTicket)
      .where(and(eq(supportTicket.userId, userId), inArray(supportTicket.status, ACTIVE_STATUSES)));

    if (!canSubmitTicket(active)) {
      return res.status(409).json({
        error: `You already have ${OPEN_TICKET_CAP} open support tickets. Please wait for a response before submitting another.`,
      });
    }

    const id = randomUUID();

    // shortcut: an image uploaded before a failed insert is left orphaned in Cloudinary; clean up if storage cost matters.
    const attachmentUrl = req.file
      ? await uploadImage(req.file.buffer, { folder: "ecochain/support", public_id: `ticket_${id}` })
      : null;

    const created = await db.transaction(async (tx) => {
      const [row] = await tx
        .insert(supportTicket)
        .values({ id, userId, ...parsed.data, attachmentUrl })
        .returning();

      await insertTicketNotification(tx, row, null);

      return row;
    });

    return res.status(201).json({ data: serializeTicket(created) });
  } catch (error) {
    console.error("Failed to submit support ticket:", error);

    return res.status(500).json({ error: "Failed to submit support ticket." });
  }
};

// GET /api/v1/admin/support/tickets
export const listTickets = async (req: Request, res: Response) => {
  const parsed = parseListQuery(listTicketsQuerySchema, req.query);

  if (!parsed) return res.status(400).json({ error: "Invalid support ticket query." });
  const { limit, offset, search, status, problemType } = parsed;
  const filters: (SQL | undefined)[] = [];

  if (search) {
    const pattern = containsPattern(search);
    filters.push(or(ilike(supportTicket.id, pattern), ilike(user.name, pattern), ilike(user.email, pattern), ilike(supportTicket.message, pattern)));
  }

  if (status) filters.push(eq(supportTicket.status, status));

  if (problemType) filters.push(eq(supportTicket.problemType, problemType));

  const where = filters.length ? and(...filters) : undefined;

  try {
    const [rows, [{ total }], statusRows] = await Promise.all([
      db
        .select({ ticket: supportTicket, userName: user.name, userEmail: user.email })
        .from(supportTicket)
        .innerJoin(user, eq(user.id, supportTicket.userId))
        .where(where)
        .orderBy(desc(supportTicket.createdAt), desc(supportTicket.id))
        .limit(limit)
        .offset(offset),
      db.select({ total: count() }).from(supportTicket).innerJoin(user, eq(user.id, supportTicket.userId)).where(where),
      db.select({ status: supportTicket.status, count: count() }).from(supportTicket).groupBy(supportTicket.status),
    ]);

    return res.json({
      total,
      counts: ticketStatusCounts(statusRows),
      data: rows.map(({ ticket, userName, userEmail }) => ({ ...serializeTicket(ticket), userName, userEmail })),
    });
  } catch (error) {
    console.error("Failed to load support tickets:", error);

    return res.status(500).json({ error: "Failed to load support tickets." });
  }
};

// PATCH /api/v1/admin/support/tickets/:id
// Staff may move a ticket to any status; reopening ignores the per-user cap.
export const updateTicketStatus = async (req: Request, res: Response) => {
  const parsed = updateStatusSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid ticket status." });
  }

  const id = String(req.params.id);
  const next = parsed.data.status;

  try {
    const result = await db.transaction(async (tx) => {
      // Row lock so concurrent staff edits record the right "from" status and notify once.
      const [current] = await tx.select().from(supportTicket).where(eq(supportTicket.id, id)).limit(1).for("update");

      if (!current) return null;

      if (current.status === next) return current;

      const [updated] = await tx
        .update(supportTicket)
        .set({
          status: next,
          // Keep the resolution time when a Resolved ticket is later Closed.
          resolvedAt: next === "resolved" ? new Date() : next === "closed" ? current.resolvedAt : null,
        })
        .where(eq(supportTicket.id, id))
        .returning();

      await insertTicketNotification(tx, updated, current.status);

      await writeAuditEvent(tx, {
        actorId: req.user.id,
        actorName: req.user.name ?? "",
        actorRole: req.user.role ?? "",
        kind: "support_ticket_status_changed",
        from: current.status,
        to: next,
        target: id,
        ipAddress: req.ip,
      });

      return updated;
    });

    if (!result) {
      return res.status(404).json({ error: "Support ticket not found." });
    }

    const [owner] = await db
      .select({ userName: user.name, userEmail: user.email })
      .from(user)
      .where(eq(user.id, result.userId))
      .limit(1);

    return res.json({ data: { ...serializeTicket(result), ...owner } });
  } catch (error) {
    console.error("Failed to update support ticket:", error);

    return res.status(500).json({ error: "Failed to update support ticket." });
  }
};

// GET /api/v1/user/support/mine
export const listMyTickets = async (req: Request, res: Response) => {
  try {
    const rows = await db
      .select()
      .from(supportTicket)
      .where(eq(supportTicket.userId, req.user.id))
      .orderBy(desc(supportTicket.createdAt))
      .limit(100);

    return res.json({ data: rows.map(serializeTicket) });
  } catch (error) {
    console.error("Failed to load user support tickets:", error);

    return res.status(500).json({ error: "Failed to load your support tickets." });
  }
};

// GET /api/v1/user/support/mine/:id
export const getMyTicket = async (req: Request, res: Response) => {
  try {
    const [row] = await db
      .select()
      .from(supportTicket)
      .where(and(eq(supportTicket.id, String(req.params.id)), eq(supportTicket.userId, req.user.id)))
      .limit(1);

    if (!row) {
      return res.status(404).json({ error: "Support ticket not found." });
    }

    return res.json({ data: serializeTicket(row) });
  } catch (error) {
    console.error("Failed to load support ticket:", error);

    return res.status(500).json({ error: "Failed to load support ticket." });
  }
};
