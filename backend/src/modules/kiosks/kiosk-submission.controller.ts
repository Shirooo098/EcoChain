import { Request, Response } from "express";
import { and, eq, gt, isNull } from "drizzle-orm";
import { randomBytes, randomUUID } from "crypto";
import { db } from "../../lib/db";
import { DEFAULT_MATERIAL_RATES, MaterialRate } from "../../lib/material-rates";
import {
  depositPass,
  kiosk,
  materialRateConfig,
  submissionReservation,
  user,
} from "../../lib/schema";
import { hashDepositPass } from "../../lib/deposit-pass";
import { auth } from "../../lib/auth";
import { normalizePhoneNumber, validateE164 } from "../../lib/phone";
import { isPublicRegistrationAllowed } from "../../lib/public-registration";
import {
  finalizeKioskSubmission as finalizeSubmission,
  KioskSubmissionError,
  SUBMISSION_RESERVATION_LIFETIME_MS,
} from "./submission-finalization";
import { CURRENT_TERMS_VERSION } from "../../lib/profile-completion";
import { writeAuditEvent } from "../audit-log/audit.persistence";

const DEFAULT_MULTIPLIER_VERSION = "defaults-v1";

async function activeMaterialRateMultipliers(
  source: any,
): Promise<{ rates: Record<string, MaterialRate>; version: string }> {
  const [row] = await source
    .select({
      rates: materialRateConfig.rates,
      version: materialRateConfig.version,
    })
    .from(materialRateConfig)
    .where(eq(materialRateConfig.id, 1))
    .limit(1);

  const materialRateMultipliers =
    row?.rates && Object.keys(row.rates).length
      ? (row.rates as Record<string, MaterialRate>)
      : DEFAULT_MATERIAL_RATES;

  return {
    rates: JSON.parse(JSON.stringify(materialRateMultipliers)),
    version: row?.version ?? DEFAULT_MULTIPLIER_VERSION,
  };
}

export async function createUserDepositPass(
  req: Request,
  res: Response,
): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + 5 * 60_000);
  await db.insert(depositPass).values({
    id: randomUUID(),
    tokenHash: hashDepositPass(token),
    userId: req.user.id,
    expiresAt,
  });
  res
    .status(201)
    .json({ depositPass: token, expiresAt: expiresAt.toISOString() });
}

export async function createQrReservation(
  req: Request,
  res: Response,
): Promise<void> {
  const token = String(req.body?.depositPass ?? "").trim();

  if (!token || token.length > 256 || !req.kioskId)
    return void res.status(400).json({ error: "Invalid reservation request." });

  try {
    const result = await db.transaction(async (tx) => {
      let userId: string | null = null;

      const [reusableUser] = await tx
        .select({
          id: user.id,
          banned: user.banned,
          banExpires: user.banExpires,
        })
        .from(user)
        .where(eq(user.depositPassId, token))
        .limit(1);

      if (reusableUser) {
        const banExpires = reusableUser.banExpires
          ? new Date(reusableUser.banExpires).getTime()
          : 0;

        if (
          reusableUser.banned === true &&
          (!banExpires || banExpires > Date.now())
        ) {
          throw new Error("user-banned");
        }

        userId = reusableUser.id;
      } else {
        const [pass] = await tx
          .select()
          .from(depositPass)
          .where(
            and(
              eq(depositPass.tokenHash, hashDepositPass(token)),
              isNull(depositPass.consumedAt),
              gt(depositPass.expiresAt, new Date()),
            ),
          )
          .for("update")
          .limit(1);

        if (!pass) throw new Error("invalid-pass");
        await tx
          .update(depositPass)
          .set({ consumedAt: new Date() })
          .where(eq(depositPass.id, pass.id));
        userId = pass.userId;
      }

      const id = randomUUID();
      const active = await activeMaterialRateMultipliers(tx);
      await tx.insert(submissionReservation).values({
        id,
        userId,
        kioskId: req.kioskId!,
        authMethod: "qr",
        rateSnapshot: active.rates,
        rateVersion: active.version,
        status: "open",
      });

      return { id, version: active.version };
    });

    res.status(201).json({
      reservationId: result.id,
      authMethod: "qr",
      rateVersion: result.version,
      expiresAt: new Date(
        Date.now() + SUBMISSION_RESERVATION_LIFETIME_MS,
      ).toISOString(),
    });
  } catch {
    res.status(401).json({ error: "Invalid reservation request." });
  }
}

export async function sendKioskOtp(req: Request, res: Response): Promise<void> {
  const phoneNumber =
    normalizePhoneNumber(String(req.body?.phoneNumber ?? "").trim()) ?? "";

  if (!validateE164(phoneNumber))
    return void res.status(200).json({ status: true });

  const [existing] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.phoneNumber, phoneNumber))
    .limit(1);

  if (!existing && !(await isPublicRegistrationAllowed()))
    return void res.status(200).json({ status: true });

  try {
    await (auth.api as any).sendPhoneNumberOTP({ body: { phoneNumber } });
  } catch {
    // Keep OTP existence and gateway failures indistinguishable to the kiosk.
  }

  res.status(200).json({ status: true, termsVersion: CURRENT_TERMS_VERSION });
}

export async function verifyKioskOtp(
  req: Request,
  res: Response,
): Promise<void> {
  const phoneNumber =
    normalizePhoneNumber(String(req.body?.phoneNumber ?? "").trim()) ?? "";

  const code = String(req.body?.otp ?? req.body?.code ?? "").trim();

  if (!req.kioskId || !validateE164(phoneNumber) || !code)
    return void res
      .status(400)
      .json({ error: "Invalid verification request." });

  try {
    const [existing] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.phoneNumber, phoneNumber))
      .limit(1);

    const termsVersion =
      typeof req.body?.termsVersion === "string"
        ? req.body.termsVersion.trim()
        : "";

    if (
      !existing &&
      (!(await isPublicRegistrationAllowed()) ||
        req.body?.termsAccepted !== true ||
        termsVersion !== CURRENT_TERMS_VERSION)
    )
      throw new Error("registration-not-allowed");

    const result = await (auth.api as any).verifyPhoneNumber({
      body: { phoneNumber, code, disableSession: true },
    });

    const userId = result?.user?.id;

    if (!userId)
      return void res
        .status(401)
        .json({ error: "Invalid verification request." });

    if (!existing)
      await db
        .update(user)
        .set({
          termsAcceptedAt: new Date(),
          termsVersion: CURRENT_TERMS_VERSION,
        })
        .where(eq(user.id, userId));
    const id = randomUUID();
    const active = await activeMaterialRateMultipliers(db);
    await db.insert(submissionReservation).values({
      id,
      userId,
      kioskId: req.kioskId,
      authMethod: "sms",
      rateSnapshot: active.rates,
      rateVersion: active.version,
      termsAcceptedAt: existing ? null : new Date(),
      termsVersion: existing ? null : CURRENT_TERMS_VERSION,
      status: "open",
    });
    res.status(201).json({
      reservationId: id,
      authMethod: "sms",
      rateVersion: active.version,
    });
  } catch {
    res.status(401).json({ error: "Invalid verification request." });
  }
}

export async function finalizeKioskSubmission(
  req: Request,
  res: Response,
): Promise<void> {
  const reservationId = String(req.body?.reservationId ?? "").trim();

  const clientSubmissionId = String(
    req.body?.clientSubmissionId ?? req.headers["idempotency-key"] ?? "",
  ).trim();

  if (
    !req.kioskId ||
    !reservationId ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      clientSubmissionId,
    )
  ) {
    return void res
      .status(400)
      .json({ error: "reservationId and UUID Idempotency-Key are required." });
  }

  try {
    const result = await finalizeSubmission({
      kioskId: req.kioskId,
      reservationId,
      clientSubmissionId,
      items: req.body?.items,
    });

    const body: Record<string, unknown> = {
      submissionId: result.id,
      submissionPoints: result.points,
      replayed: result.replayed,
      reference: result.id.slice(-4),
    };

    if (result.authMethod === "qr" && result.balance !== null)
      body.balance = result.balance;
    res.status(result.replayed ? 200 : 201).json(body);
  } catch (error) {
    if (error instanceof KioskSubmissionError) {
      if (error.code === "reservation-conflict")
        return void res
          .status(409)
          .json({ error: "Idempotency-Key belongs to another reservation." });

      if (error.code === "reservation-not-open")
        return void res
          .status(409)
          .json({ error: "Reservation is no longer open." });

      return void res.status(400).json({ error: "Invalid kiosk submission." });
    }

    console.error("Failed to save kiosk submission:", error);
    res.status(500).json({ error: "Failed to save kiosk submission" });
  }
}

export async function listQuarantinedReservations(
  _req: Request,
  res: Response,
): Promise<void> {
  const rows = await db
    .select({
      id: submissionReservation.id,
      kioskId: submissionReservation.kioskId,
      status: submissionReservation.status,
      createdAt: submissionReservation.createdAt,
      lastError: submissionReservation.rejectionReason,
    })
    .from(submissionReservation)
    .where(eq(submissionReservation.status, "quarantined"));

  res.json({ reservations: rows });
}

export async function retryQuarantinedReservation(
  req: Request,
  res: Response,
): Promise<void> {
  const id = String(req.params.reservationId ?? "");

  const row = await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(submissionReservation)
      .set({
        status: "open",
        retryExpiresAt: new Date(
          Date.now() + SUBMISSION_RESERVATION_LIFETIME_MS,
        ),
      })
      .where(
        and(
          eq(submissionReservation.id, id),
          eq(submissionReservation.status, "quarantined"),
        ),
      )
      .returning({ id: submissionReservation.id });

    if (updated)
      await writeAuditEvent(tx, { actorId: req.user.id, actorName: req.user.name ?? "", actorRole: req.user.role ?? "", kind: "quarantine_retried", target: updated.id, ipAddress: req.ip });

    return updated;
  });

  if (!row)
    return void res.status(404).json({ error: "Quarantine record not found." });
  res.json({ reservationId: row.id, status: "open" });
}

export async function rejectQuarantinedReservation(
  req: Request,
  res: Response,
): Promise<void> {
  const reason =
    typeof req.body?.reason === "string" ? req.body.reason.trim() : "";

  if (!reason)
    return void res
      .status(400)
      .json({ error: "A rejection reason is required." });

  const row = await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(submissionReservation)
      .set({
        status: "rejected",
        rejectedAt: new Date(),
        rejectedBy: req.user.id,
        rejectionReason: reason.slice(0, 500),
      })
      .where(
        and(
          eq(submissionReservation.id, String(req.params.reservationId ?? "")),
          eq(submissionReservation.status, "quarantined"),
        ),
      )
      .returning({ id: submissionReservation.id });

    if (updated)
      await writeAuditEvent(tx, { actorId: req.user.id, actorName: req.user.name ?? "", actorRole: req.user.role ?? "", kind: "quarantine_rejected", target: updated.id, ipAddress: req.ip });

    return updated;
  });

  if (!row)
    return void res.status(404).json({ error: "Quarantine record not found." });
  res.json({ reservationId: row.id, status: "rejected" });
}

export async function quarantineReservation(
  req: Request,
  res: Response,
): Promise<void> {
  const id = String(req.params.reservationId ?? "");

  const [row] = await db
    .update(submissionReservation)
    .set({
      status: "quarantined",
      quarantinedAt: new Date(),
      retryExpiresAt: null,
    })
    .where(
      and(
        eq(submissionReservation.id, id),
        eq(submissionReservation.kioskId, req.kioskId!),
        eq(submissionReservation.status, "open"),
      ),
    )
    .returning({ id: submissionReservation.id });

  if (!row)
    return void res.status(404).json({ error: "Reservation not found." });
  res.json({ reservationId: row.id, status: "quarantined" });
}
