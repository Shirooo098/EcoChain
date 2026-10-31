import type { Request } from "express";
import { z } from "zod";

const integerQuery = z.string().regex(/^(0|[1-9][0-9]*)$/);
export const MAX_OFFSET = 1_000_000;

// Paged list endpoints share this shape: integer-string limit/offset, as Express delivers them.
export const pagingParams = (defaultLimit: number) => ({
  limit: integerQuery.transform(Number).pipe(z.number().min(1).max(100)).default(defaultLimit),
  offset: integerQuery.transform(Number).refine((value) => Number.isSafeInteger(value) && value <= MAX_OFFSET).default(0),
});

export const searchField = z.string().trim().max(100).optional();

// Comma-separated enum filter, e.g. role=admin,moderator.
export const enumList = <T extends readonly [string, ...string[]]>(values: T) =>
  z.string()
    .transform((raw) => [...new Set(raw.split(",").map((v) => v.trim()).filter(Boolean))])
    .pipe(z.array(z.enum(values)).min(1))
    .optional();

// Contains-match pattern with LIKE wildcards escaped, so "_" or "100%" match literally.
export const containsPattern = (term: string) => `%${term.replace(/[\\%_]/g, "\\$&")}%`;

// Express parses ?a=1&a=2 into an array and ?a[b]=1 into an object; only flat string params are accepted.
const flatQuery = z.record(z.string(), z.string());

// Returns null for repeated or nested parameters and anything the strict schema rejects.
export function parseListQuery<S extends z.ZodType>(schema: S, query: Request["query"]): z.infer<S> | null {
  const flat = flatQuery.safeParse(query);

  if (!flat.success) return null;
  const parsed = schema.safeParse(flat.data);

  return parsed.success ? parsed.data : null;
}
