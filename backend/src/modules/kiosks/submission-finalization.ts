import { randomUUID } from "crypto";
import { and, eq, gt, or } from "drizzle-orm";
import { db } from "../../lib/db";
import { credit } from "../../lib/points-ledger";
import {
  BASE_MATERIAL_TYPES,
  BaseMaterialType,
  MaterialRate,
} from "../../lib/material-rates";
import {
  submission,
  submissionItem,
  submissionReservation,
  user,
} from "../../lib/schema";

export const SUBMISSION_RESERVATION_LIFETIME_MS = 24 * 60 * 60_000;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface KioskSubmissionItemInput {
  materialType?: unknown;
  qualityState?: unknown;
  measuredWeightGrams?: unknown;
}

export interface ScoredSubmissionItem {
  materialType: BaseMaterialType;
  qualityState: "good" | "bad";
  measuredWeightGrams: number;
  awardedPoints: number;
}

export class KioskSubmissionError extends Error {
  constructor(
    public code:
      | "invalid-items"
      | "invalid-item"
      | "reservation-not-open"
      | "reservation-conflict",
  ) {
    super(code);
  }
}

export interface FinalizeKioskSubmissionInput {
  kioskId: string;
  reservationId: string;
  clientSubmissionId: string;
  items: unknown;
}

export interface FinalizeKioskSubmissionResult {
  id: string;
  points: number;
  replayed: boolean;
  balance: number | null;
  authMethod?: "qr" | "sms";
}

function isMaterialType(value: unknown): value is BaseMaterialType {
  return (
    typeof value === "string" &&
    (BASE_MATERIAL_TYPES as readonly string[]).includes(value)
  );
}

function isQualityState(value: unknown): value is "good" | "bad" {
  return value === "good" || value === "bad";
}

export function scoreSubmissionItems(
  rawItems: unknown,
  materialRateMultipliers: Record<string, MaterialRate>,
): ScoredSubmissionItem[] {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50)
    throw new KioskSubmissionError("invalid-items");

  return rawItems.map((rawItem) => {
    if (typeof rawItem !== "object" || rawItem === null)
      throw new KioskSubmissionError("invalid-item");
    const item = rawItem as KioskSubmissionItemInput;

    if (
      !isMaterialType(item.materialType) ||
      !isQualityState(item.qualityState)
    )
      throw new KioskSubmissionError("invalid-item");

    const weight = Number(item.measuredWeightGrams);
    const multiplier = materialRateMultipliers[item.materialType];

    if (
      !multiplier ||
      !Number.isFinite(weight) ||
      weight <= 0 ||
      weight > 100_000 ||
      !Number.isFinite(multiplier.pointsPerGram) ||
      !Number.isFinite(multiplier.badQualityFactor)
    )
      throw new KioskSubmissionError("invalid-item");

    const points = Math.max(
      0,
      Math.round(
        weight *
          multiplier.pointsPerGram *
          (item.qualityState === "bad" ? multiplier.badQualityFactor : 1),
      ),
    );

    if (!Number.isSafeInteger(points))
      throw new KioskSubmissionError("invalid-item");

    return {
      materialType: item.materialType,
      qualityState: item.qualityState,
      measuredWeightGrams: weight,
      awardedPoints: points,
    };
  });
}

async function findReplay(
  source: typeof db | Tx,
  kioskId: string,
  clientSubmissionId: string,
): Promise<
  (FinalizeKioskSubmissionResult & { reservationId: string | null }) | undefined
> {
  const [existing] = await source
    .select({
      id: submission.id,
      total: submission.totalCalculatedPoints,
      reservationId: submission.reservationId,
      userId: submission.userId,
    })
    .from(submission)
    .where(
      and(
        eq(submission.kioskId, kioskId),
        eq(submission.clientSubmissionId, clientSubmissionId),
      ),
    )
    .limit(1);

  if (!existing) return undefined;

  const [priorReservation] = existing.reservationId
    ? await source
        .select({ authMethod: submissionReservation.authMethod })
        .from(submissionReservation)
        .where(eq(submissionReservation.id, existing.reservationId))
        .limit(1)
    : [];

  const [priorUser] =
    priorReservation?.authMethod === "qr"
      ? await source
          .select({ pointsBalance: user.pointsBalance })
          .from(user)
          .where(eq(user.id, existing.userId))
          .limit(1)
      : [];

  const authMethod =
    priorReservation?.authMethod === "qr" ||
    priorReservation?.authMethod === "sms"
      ? priorReservation.authMethod
      : undefined;

  return {
    id: existing.id,
    points: existing.total,
    replayed: true,
    balance: priorUser?.pointsBalance ?? null,
    authMethod,
    reservationId: existing.reservationId,
  };
}

async function finalizeInTransaction(
  tx: Tx,
  input: FinalizeKioskSubmissionInput,
): Promise<FinalizeKioskSubmissionResult> {
  const replay = await findReplay(tx, input.kioskId, input.clientSubmissionId);

  if (replay) {
    if (replay.reservationId !== input.reservationId)
      throw new KioskSubmissionError("reservation-conflict");
    const { reservationId: _reservationId, ...result } = replay;

    return result;
  }

  const now = new Date();

  const [reservation] = await tx
    .select()
    .from(submissionReservation)
    .where(
      and(
        eq(submissionReservation.id, input.reservationId),
        eq(submissionReservation.kioskId, input.kioskId),
        or(
          gt(
            submissionReservation.createdAt,
            new Date(Date.now() - SUBMISSION_RESERVATION_LIFETIME_MS),
          ),
          gt(submissionReservation.retryExpiresAt, now),
        ),
      ),
    )
    .for("update")
    .limit(1);

  if (!reservation || reservation.status !== "open")
    throw new KioskSubmissionError("reservation-not-open");

  const scored = scoreSubmissionItems(
    input.items,
    reservation.rateSnapshot as Record<string, MaterialRate>,
  );

  const points = scored.reduce((sum, item) => sum + item.awardedPoints, 0);

  if (!Number.isSafeInteger(points))
    throw new KioskSubmissionError("invalid-item");

  const id = randomUUID();
  await tx.insert(submission).values({
    id,
    userId: reservation.userId,
    kioskId: input.kioskId,
    reservationId: input.reservationId,
    clientSubmissionId: input.clientSubmissionId,
    idempotencyKey: input.clientSubmissionId,
    totalCalculatedPoints: points,
  });
  await tx.insert(submissionItem).values(
    scored.map((item) => ({
      id: randomUUID(),
      submissionId: id,
      ...item,
    })),
  );

  const balance = await credit(tx, {
    userId: reservation.userId,
    amount: points,
    reason: "kiosk_submission",
    referenceId: id,
  });

  await tx
    .update(submissionReservation)
    .set({
      status: "submitted",
      submittedAt: new Date(),
      retryExpiresAt: null,
    })
    .where(eq(submissionReservation.id, input.reservationId));

  return {
    id,
    points,
    replayed: false,
    balance,
    authMethod:
      reservation.authMethod === "qr" || reservation.authMethod === "sms"
        ? reservation.authMethod
        : undefined,
  };
}

export async function finalizeKioskSubmission(
  input: FinalizeKioskSubmissionInput,
): Promise<FinalizeKioskSubmissionResult> {
  try {
    return await db.transaction((tx) => finalizeInTransaction(tx, input));
  } catch (error) {
    if (error instanceof KioskSubmissionError) throw error;

    // A concurrent request may win the unique kiosk/idempotency constraint.
    // Re-read the winner so retries have the same response as ordinary replays.
    const winner = await findReplay(
      db,
      input.kioskId,
      input.clientSubmissionId,
    );

    if (winner) {
      if (winner.reservationId !== input.reservationId)
        throw new KioskSubmissionError("reservation-conflict");
      const { reservationId: _reservationId, ...result } = winner;

      return result;
    }

    throw error;
  }
}
