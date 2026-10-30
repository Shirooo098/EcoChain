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

const PROBLEM_TYPE_LABELS: Record<ProblemType, string> = {
  "wrong-points": "Wrong Points",
  "app-bug": "App Bug",
  "account-issue": "Account Issue",
  other: "Other",
};

type TicketNotification = { type: string; title: string; message: string };

// prev is null for a brand-new submission. In Progress never notifies.
export function notificationFor(
  prev: TicketStatus | null,
  next: TicketStatus,
  problemType: ProblemType,
): TicketNotification | null {
  if (prev === next) return null;
  const label = PROBLEM_TYPE_LABELS[problemType] ?? "Support";

  if (prev === null) {
    return {
      type: "support_ticket_received",
      title: "Support Ticket Received",
      message: `We received your ${label} support ticket. Our team will reply to your email within one business day.`,
    };
  }
  switch (next) {
    case "open":
      return {
        type: "support_ticket_reopened",
        title: "Support Ticket Reopened",
        message: `Your ${label} support ticket has been reopened. Our team is taking another look.`,
      };
    case "resolved":
      return {
        type: "support_ticket_resolved",
        title: "Support Ticket Resolved",
        message: `Your ${label} support ticket has been resolved. Check your email for our reply.`,
      };
    case "closed":
      return {
        type: "support_ticket_closed",
        title: "Support Ticket Closed",
        message: `Your ${label} support ticket has been closed. If you still need help, you can submit a new ticket.`,
      };
    default:
      return null;
  }
}
