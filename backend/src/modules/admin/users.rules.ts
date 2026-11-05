import { z } from "zod";
import { enumList, pagingParams, searchField } from "../../lib/list-query";

export const USER_ROLES = ["user", "moderator", "admin"] as const;
export const USER_STATUSES = ["active", "banned"] as const;

export const listUsersQuerySchema = z.object({
  ...pagingParams(10),
  search: searchField,
  role: enumList(USER_ROLES),
  status: enumList(USER_STATUSES),
  barangay: searchField,
}).strict();
