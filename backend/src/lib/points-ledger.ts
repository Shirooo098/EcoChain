import { randomUUID } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "./db";
import { pointsTransaction, user } from "./schema";

export type PointsReason =
  "kiosk_submission" | "redemption" | "redemption_rejected_refund";

export class PointsLedgerError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

export interface PointsMovement {
  userId: string;
  amount: number;
  reason: PointsReason;
  referenceId?: string;
}

async function move(
  tx: Tx,
  direction: 1 | -1,
  { userId, amount, reason, referenceId }: PointsMovement,
): Promise<number> {
  if (!Number.isInteger(amount) || amount < 0)
    throw new PointsLedgerError(
      400,
      "Amount must be a whole number of Eco-Points.",
    );

  const [row] = await tx
    .select({ pointsBalance: user.pointsBalance })
    .from(user)
    .where(eq(user.id, userId))
    .for("update");

  if (!row) throw new PointsLedgerError(404, "User not found.");

  const newBalance = row.pointsBalance + direction * amount;

  if (newBalance < 0) throw new PointsLedgerError(400, "Insufficient points.");

  await tx
    .update(user)
    .set({ pointsBalance: newBalance })
    .where(eq(user.id, userId));

  await tx.insert(pointsTransaction).values({
    id: randomUUID(),
    userId,
    amount: direction * amount,
    reason,
    referenceId,
  });

  return newBalance;
}

export const credit = (tx: Tx, movement: PointsMovement) =>
  move(tx, 1, movement);

export const debit = (tx: Tx, movement: PointsMovement) =>
  move(tx, -1, movement);
