import { Request, Response } from "express";
import { randomUUID } from "crypto";
import { and, eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { kiosk, submission, submissionItem } from "../../lib/schema";
import { credit } from "../../lib/points-ledger";
import {
  DEFAULT_MATERIAL_RATES,
  BASE_MATERIAL_TYPES,
  MaterialRate,
} from "../../lib/material-rates";

interface SubmissionItemInput {
  materialType: string;
  qualityState: "good" | "bad";
  measuredWeightGrams: number;
}

class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

function calculateAwardedPoints(
  item: SubmissionItemInput,
  rates: Record<string, MaterialRate>,
): number {
  const rate = rates[item.materialType];

  // Unknown materials are rejected upstream; this guard keeps a stale rate
  // table from ever awarding unbounded points.
  if (!rate) return 0;
  const factor = item.qualityState === "bad" ? rate.badQualityFactor : 1;

  return Math.max(
    0,
    Math.round(item.measuredWeightGrams * rate.pointsPerGram * factor),
  );
}

export const createSubmission = async (req: Request, res: Response) => {
  const userId = (req as any).user.id as string;

  const body = req.body as {
    kioskId?: string;
    idempotencyKey?: string;
    items?: {
      materialType?: string;
      qualityState?: string;
      measuredWeightGrams?: number;
    }[];
  };

  const idempotencyKey = String(req.headers["idempotency-key"] ?? "").trim();

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      idempotencyKey,
    )
  ) {
    return res.status(400).json({ error: "Idempotency-Key must be a UUID." });
  }

  const rawItems = body?.items;

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return res
      .status(400)
      .json({ error: "Submission requires a non-empty items list." });
  }

  const parsedItems: SubmissionItemInput[] = [];

  for (const raw of rawItems) {
    if (
      typeof raw?.materialType !== "string" ||
      !BASE_MATERIAL_TYPES.includes(raw.materialType as any)
    ) {
      return res
        .status(400)
        .json({ error: `Unrecognized material type: '${raw?.materialType}'.` });
    }

    if (raw.qualityState !== "good" && raw.qualityState !== "bad") {
      return res
        .status(400)
        .json({ error: "qualityState must be 'good' or 'bad'." });
    }

    const weight = Number(raw?.measuredWeightGrams);

    if (!Number.isFinite(weight) || weight <= 0 || weight > 100_000) {
      return res.status(400).json({
        error: "Each item needs a measuredWeightGrams between 0 and 100000.",
      });
    }

    parsedItems.push({
      materialType: raw.materialType,
      qualityState: raw.qualityState,
      measuredWeightGrams: weight,
    });
  }

  try {
    const result = await db.transaction(async (tx) => {
      if (idempotencyKey) {
        const [existing] = await tx
          .select({
            id: submission.id,
            totalCalculatedPoints: submission.totalCalculatedPoints,
          })
          .from(submission)
          .where(
            and(
              eq(submission.userId, userId),
              eq(submission.idempotencyKey, idempotencyKey),
            ),
          )
          .limit(1);

        if (existing)
          return {
            submissionId: existing.id,
            totalCalculatedPoints: existing.totalCalculatedPoints,
            newBalance: null,
            replay: true,
          };
      }

      if (body.kioskId) {
        const [kioskRow] = await tx
          .select({ id: kiosk.id })
          .from(kiosk)
          .where(eq(kiosk.id, body.kioskId))
          .limit(1);

        if (!kioskRow) throw new HttpError(400, "Unknown kioskId.");
      }

      const rates = DEFAULT_MATERIAL_RATES;

      const scored = parsedItems.map((item) => ({
        ...item,
        awardedPoints: calculateAwardedPoints(item, rates),
      }));

      const totalCalculatedPoints = scored.reduce(
        (sum, item) => sum + item.awardedPoints,
        0,
      );

      const submissionId = randomUUID();
      await tx.insert(submission).values({
        id: submissionId,
        userId,
        kioskId: body.kioskId ?? null,
        idempotencyKey,
        totalCalculatedPoints,
      });

      await tx.insert(submissionItem).values(
        scored.map((item) => ({
          id: randomUUID(),
          submissionId,
          materialType: item.materialType,
          qualityState: item.qualityState,
          measuredWeightGrams: item.measuredWeightGrams,
          awardedPoints: item.awardedPoints,
        })),
      );

      const newBalance = await credit(tx, {
        userId,
        amount: totalCalculatedPoints,
        reason: "kiosk_submission",
        referenceId: submissionId,
      });

      return { submissionId, totalCalculatedPoints, newBalance, replay: false };
    });

    res.status(result.replay ? 200 : 201).json({
      success: true,
      submissionId: result.submissionId,
      totalPoints: result.totalCalculatedPoints,
      newBalance: result.newBalance,
      replayed: result.replay,
    });
  } catch (err: any) {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message });
    }

    console.error("Failed to save kiosk submission:", err);
    res.status(500).json({ error: "Failed to save kiosk submission" });
  }
};
