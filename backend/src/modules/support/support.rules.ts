import { z } from "zod";

export const PROBLEM_TYPES = ["wrong-points", "app-bug", "account-issue", "other"] as const;
export const TICKET_STATUSES = ["open", "in_progress", "resolved", "closed"] as const;

export type ProblemType = (typeof PROBLEM_TYPES)[number];
export type TicketStatus = (typeof TICKET_STATUSES)[number];

// Tickets not yet Resolved or Closed count against the per-user cap.
export const ACTIVE_STATUSES: TicketStatus[] = ["open", "in_progress"];
export const OPEN_TICKET_CAP = 3;

export const submitTicketSchema = z.object({
  problemType: z.enum(PROBLEM_TYPES),
  message: z.string().trim().min(1).max(2000),
});

export function canSubmitTicket(activeCount: number) {
  return activeCount < OPEN_TICKET_CAP;
}

export const updateStatusSchema = z.object({ status: z.enum(TICKET_STATUSES) });
