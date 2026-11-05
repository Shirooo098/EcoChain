import { Request, Response } from "express";
import { and, eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { db } from "../../lib/db";
import { account, session, user } from "../../lib/schema";
import { auth } from "../../lib/auth";
import { CURRENT_TERMS_VERSION } from "../../lib/profile-completion";
import { evaluateMobileAccess } from "../../lib/mobile-access";

const completionInput = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(128).optional(),
  confirmPassword: z.string().min(8).max(128).optional(),
  termsAccepted: z.literal(true),
  termsVersion: z.literal(CURRENT_TERMS_VERSION),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/),
  barangay: z.string().trim().min(1),
  city: z.string().trim().min(1),
  stateOrProvince: z.string().trim().min(1),
  zipCode: z.string().trim().regex(/^\d{4}$/),
  lot: z.string().trim().optional(),
  houseNo: z.string().trim().optional(),
  street: z.string().trim().optional(),
}).refine((value) =>
  value.password === undefined || value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "Passwords must match.",
});

export async function completeRegistration(
  req: Request,
  res: Response,
): Promise<void> {
  const current = req.user;

  if (!current) {
    res
      .status(403)
      .json({ error: "Registration completion is not available." });

    return;
  }

  const parsed = completionInput.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: "Invalid registration details." });

    return;
  }

  const input = parsed.data;
  let accessState: string | undefined;

  try {
    await db.transaction(async (tx) => {
      const [lockedUser] = await tx
        .select()
        .from(user)
        .where(eq(user.id, current.id))
        .for("update")
        .limit(1);

      if (!lockedUser) throw new Error("USER_NOT_FOUND");

      const credential = await tx
        .select({ id: account.id })
        .from(account)
        .where(and(eq(account.userId, current.id), eq(account.providerId, "credential")))
        .limit(1);

      const access = evaluateMobileAccess(lockedUser, Boolean(credential.length));

      if (access.state !== "REGISTRATION_REQUIRED") {
        accessState = access.state;

        return;
      }

      const other = await tx
        .select({ id: user.id })
        .from(user)
        .where(sql`lower(trim(${user.email})) = ${input.email}`)
        .limit(1);

      if (other.length && other[0].id !== current.id) throw new Error("EMAIL_TAKEN");

      const usernameOwner = await tx
        .select({ id: user.id })
        .from(user)
        .where(sql`lower(trim(${user.username})) = ${input.username}`)
        .limit(1);

      if (usernameOwner.length && usernameOwner[0].id !== current.id) throw new Error("USERNAME_TAKEN");
      const authContext = !credential.length ? await auth.$context : null;

      if (!credential.length && (!input.password || input.password !== input.confirmPassword)) {
        throw new Error("PASSWORD_REQUIRED");
      }

      if (!credential.length) {
        await tx.insert(account).values({
          id: randomUUID(),
          accountId: current.id,
          providerId: "credential",
          userId: current.id,
          password: await authContext!.password.hash(input.password!),
        });
      }

      await tx
        .update(user)
        .set({ name: input.name, email: input.email, username: input.username,
          barangay: input.barangay, city: input.city, stateOrProvince: input.stateOrProvince,
          zipCode: input.zipCode, lot: input.lot || null, houseNo: input.houseNo || null,
          street: input.street || null, termsAcceptedAt: new Date(), termsVersion: input.termsVersion,
          profileCompleted: true })
        .where(eq(user.id, current.id));

      if (req.session?.id) {
        await tx
          .update(session)
          .set({
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            registrationPhoneProofAt: null,
            registrationPhoneProofNumber: null,
          })
          .where(eq(session.id, req.session.id));
      }
    });

    if (accessState) {
      res.status(403).json({
        error: "Registration completion is not available.",
        code: accessState,
      });

      return;
    }

    res.json({ profileCompleted: true });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";

    if (code === "EMAIL_TAKEN" || code === "USERNAME_TAKEN") {
      res.status(409).json({
        error: code === "EMAIL_TAKEN" ? "Email is already in use." : "Username is already in use.",
        code,
      });

      return;
    }

    if (code === "PASSWORD_REQUIRED") {
      res.status(400).json({ error: "A matching password is required." });

      return;
    }

    res.status(500).json({ error: "Unable to complete registration." });
  }
}
