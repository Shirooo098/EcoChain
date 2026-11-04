import { DRAFT_COMPLETE_ENDPOINT, SORT_ENDPOINT } from "./config";

export interface SubmissionItem {
  materialType: string;
  qualityState: "good" | "bad";
  measuredWeightGrams: number;
}

export type SubmitOutcome = "submitted" | "queued";

export interface SubmitResult {
  outcome: SubmitOutcome;
  totalPoints?: number;
  reference?: string;
  balance?: number;
}

export class RejectedSubmissionError extends Error {}

export interface SortResult {
  outcome: string;
  items: SubmissionItem[];
}

/** The service refused to sort; `reason` is its machine-readable cause (e.g. "busy"). */
export class SortRefusedError extends Error {
  constructor(
    readonly status: number,
    readonly reason: string,
  ) {
    super(`Sort refused (${status} ${reason})`);
  }
}

const JSON_HEADERS = { "Content-Type": "application/json" };

/** Sorts the item in the Chamber; the service commits it to the draft and returns all items. */
export async function sortItem(
  reservationId: string,
  item: SubmissionItem,
): Promise<SortResult> {
  const response = await fetch(SORT_ENDPOINT, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ reservationId, ...item }),
  });

  // SAFETY: every field is optional here and checked before it is returned.
  const body = (await response.json().catch(() => ({}))) as Partial<SortResult> & {
    detail?: { reason?: string };
  };

  if (!response.ok)
    throw new SortRefusedError(response.status, body.detail?.reason ?? "unknown");

  if (!body.outcome || !Array.isArray(body.items))
    throw new Error("Malformed sort response.");

  return { outcome: body.outcome, items: body.items };
}

/** Finalizes the draft; its items were already committed by the service on each sort. */
export async function submitSubmission(
  reservationId: string,
): Promise<SubmitResult> {
  const complete = await fetch(DRAFT_COMPLETE_ENDPOINT, {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ reservationId }),
  });

  // 404: the service already finalized and removed this draft (e.g. its restart backstop).
  if (complete.status === 404) return { outcome: "submitted" };

  const body = (await complete.json().catch(() => ({}))) as {
    status?: string;
    submissionPoints?: number;
    reference?: unknown;
    balance?: unknown;
    detail?: string;
  };

  if (!complete.ok)
    throw new RejectedSubmissionError(
      body.detail ?? "Submission was rejected.",
    );

  return {
    outcome: body.status === "submitted" ? "submitted" : "queued",
    totalPoints: body.submissionPoints,
    reference: typeof body.reference === "string" ? body.reference : undefined,
    balance: typeof body.balance === "number" ? body.balance : undefined,
  };
}

// Finalization/retry is owned by the Pi service's durable SQLite worker.
export async function flushQueue(): Promise<number> {
  return 0;
}

export function queuedSubmissionCount(): number {
  return 0;
}
