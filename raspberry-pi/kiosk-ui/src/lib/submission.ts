import { DRAFT_COMPLETE_ENDPOINT, DRAFT_ITEMS_ENDPOINT } from "./config";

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

export async function submitSubmission(
  reservationId: string,
  payload: { items: SubmissionItem[] },
): Promise<SubmitResult> {
  const headers = { "Content-Type": "application/json" };

  const draft = await fetch(DRAFT_ITEMS_ENDPOINT, {
    method: "PUT",
    headers,
    body: JSON.stringify({ reservationId, items: payload.items }),
  });

  if (!draft.ok) throw new RejectedSubmissionError("Draft was rejected.");

  const complete = await fetch(DRAFT_COMPLETE_ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify({ reservationId }),
  });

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
