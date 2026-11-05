import { z } from "zod";
import { pagingParams, searchField } from "../../lib/list-query";

export const AUDIT_ACTION_TYPES = ["update", "delete", "kiosk_quarantine"] as const;

export const auditLogQuerySchema = z.object({
  ...pagingParams(50),
  search: searchField,
  actionType: z.enum(AUDIT_ACTION_TYPES).optional(),
  role: z.enum(["admin", "moderator"]).optional(),
}).strict();
