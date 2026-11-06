import { z } from "zod";
import { pagingParams, searchField } from "../../lib/list-query";

// Pending Claim is stored as pending_pickup.
export const REDEMPTION_STATUSES = ["pending_pickup", "collected", "cancelled"] as const;

export const rejectionReasonSchema = z.string().trim().min(3).max(500);

const calendarDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
});

export const listRedemptionsQuerySchema = z.object({
  ...pagingParams(10),
  search: searchField,
  status: z.enum(REDEMPTION_STATUSES).optional(),
  startDate: calendarDate.optional(),
  endDate: calendarDate.optional(),
}).strict().refine((q) => !q.startDate || !q.endDate || q.startDate <= q.endDate, {
  message: "startDate must not be after endDate.",
});

const DAY_MS = 24 * 60 * 60 * 1000;

// Date filters are Philippine calendar days (UTC+8, no DST): [start 00:00, day after end 00:00).
export function manilaDayRange(startDate?: string, endDate?: string) {
  return {
    from: startDate ? new Date(`${startDate}T00:00:00+08:00`) : undefined,
    before: endDate ? new Date(new Date(`${endDate}T00:00:00+08:00`).getTime() + DAY_MS) : undefined,
  };
}
