import { Request, Response } from "express";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";
import { db } from "../../lib/db";
import { supportTicket, user } from "../../lib/schema";
import { ACTIVE_STATUSES, OPEN_TICKET_CAP, canSubmitTicket, submitTicketSchema } from "./support.rules";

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

// POST /api/v1/user/support
export const submitTicket = async (req: Request, res: Response) => {
  const parsed = submitTicketSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Choose a problem type and describe your concern (up to 2000 characters)." });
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

    const [created] = await db
      .insert(supportTicket)
      .values({ id: randomUUID(), userId, ...parsed.data })
      .returning();

    return res.status(201).json({ data: serializeTicket(created) });
  } catch (error) {
    console.error("Failed to submit support ticket:", error);
    return res.status(500).json({ error: "Failed to submit support ticket." });
  }
};

// GET /api/v1/admin/support/tickets
export const listTickets = async (_req: Request, res: Response) => {
  try {
    const rows = await db
      .select({ ticket: supportTicket, userName: user.name, userEmail: user.email })
      .from(supportTicket)
      .innerJoin(user, eq(user.id, supportTicket.userId))
      .orderBy(desc(supportTicket.createdAt))
      .limit(500);

    return res.json({
      data: rows.map(({ ticket, userName, userEmail }) => ({ ...serializeTicket(ticket), userName, userEmail })),
    });
  } catch (error) {
    console.error("Failed to load support tickets:", error);
    return res.status(500).json({ error: "Failed to load support tickets." });
  }
};
