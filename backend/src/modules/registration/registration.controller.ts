import { Request, Response } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../../lib/db";
import { account, user } from "../../lib/schema";
import { auth } from "../../lib/auth";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function completeRegistration(
  req: Request,
  res: Response,
): Promise<void> {
  const current = req.user;
  if (
    !current ||
    current.phoneNumberVerified !== true ||
    current.profileCompleted === true
  ) {
    res
      .status(403)
      .json({ error: "Registration completion is not available." });
    return;
  }
  const {
    name,
    email,
    password,
    confirmPassword,
    termsAccepted,
    termsVersion,
  } = req.body ?? {};
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  if (
    cleanName.length < 2 ||
    !EMAIL.test(cleanEmail) ||
    typeof password !== "string" ||
    password.length < 8 ||
    password !== confirmPassword ||
    termsAccepted !== true ||
    typeof termsVersion !== "string" ||
    !termsVersion.trim()
  ) {
    res.status(400).json({ error: "Invalid registration details." });
    return;
  }
  const other = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, cleanEmail))
    .limit(1);
  if (other.length && other[0].id !== current.id) {
    res.status(409).json({ error: "Email is already in use." });
    return;
  }
  const credential = await db
    .select({ id: account.id })
    .from(account)
    .where(
      and(eq(account.userId, current.id), eq(account.providerId, "credential")),
    )
    .limit(1);
  try {
    if (credential.length && current.email !== cleanEmail) {
      res
        .status(409)
        .json({ error: "Registration completion is already in progress." });
      return;
    }
    await db
      .update(user)
      .set({
        name: cleanName,
        email: cleanEmail,
        termsAcceptedAt: new Date(),
        termsVersion: termsVersion.trim(),
      })
      .where(eq(user.id, current.id));
    if (!credential.length)
      await (auth.api as any).setPassword({
        body: { newPassword: password },
        headers: req.headers,
      });
    await db
      .update(user)
      .set({ profileCompleted: true })
      .where(eq(user.id, current.id));
    res.json({ profileCompleted: true });
  } catch {
    res.status(400).json({ error: "Unable to complete registration." });
  }
}
