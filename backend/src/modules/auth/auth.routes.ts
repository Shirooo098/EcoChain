import { Router, Request, Response, NextFunction } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../../lib/auth";
import { normalizePhoneNumber } from "../../lib/phone";
import { otpThrottlingGate } from "../../middleware/otp-throttling-gate.middleware";
import { getStatus } from "./auth.controller";
import { isPublicRegistrationAllowed } from "../../lib/public-registration";
import { db } from "../../lib/db";
import { account, user } from "../../lib/schema";
import { and, eq, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { evaluateMobileAccess } from "../../lib/mobile-access";

export const authRouter = Router();

authRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (
    req.body &&
    typeof req.body === "object" &&
    req.body.phoneNumber &&
    typeof req.body.phoneNumber === "string"
  ) {
    const normalized = normalizePhoneNumber(req.body.phoneNumber);

    if (normalized) {
      req.body.phoneNumber = normalized;
    }
  }

  next();
});

authRouter.use(otpThrottlingGate);

authRouter.use(async (req, res, next) => {
  try {
  if (req.path.endsWith("/sign-up/email")) {
    res.status(403).json({
      error: "Phone verification is required before account creation.",
      code: "PHONE_VERIFICATION_REQUIRED",
    });

    return;
  }

  if (
    ["/phone-number/send-otp", "/phone-number/verify"].some((path) => req.path.endsWith(path)) &&
    req.headers["x-ecochain-flow"] === "registration" &&
    req.headers["x-ecochain-continue-registration"] === "1"
  ) {
    const phone = normalizePhoneNumber(req.body?.phoneNumber ?? "");

    const [existing] = phone
      ? await db.select().from(user).where(eq(user.phoneNumber, phone)).limit(1)
      : [];

    if (!existing) {
      res.status(403).json({ error: "Registration continuation is unavailable." });

      return;
    }

    const [credential] = await db
      .select({ id: account.id })
      .from(account)
      .where(and(eq(account.userId, existing.id), eq(account.providerId, "credential")))
      .limit(1);

    const access = evaluateMobileAccess(existing, Boolean(credential));

    if (!["REGISTRATION_REQUIRED", "PHONE_VERIFICATION_REQUIRED"].includes(access.state)) {
      res.status(403).json({ error: "Registration continuation is unavailable." });

      return;
    }

    const current = await auth.api.getSession({
      headers: req.headers as Headers | unknown as Record<string, string>,
    });

    if (current?.user && current.user.id !== existing.id) {
      res.status(403).json({ error: "Use the same verified phone number.", code: "REGISTRATION_PHONE_MISMATCH" });

      return;
    }
  }

  if (
    req.path.endsWith("/phone-number/send-otp") &&
    req.headers["x-ecochain-flow"] === "registration"
  ) {
    const phone = req.body?.phoneNumber;

    const existing = phone
      ? (
          await db
            .select()
            .from(user)
            .where(eq(user.phoneNumber, phone))
            .limit(1)
        )[0]
      : null;

    if (!existing && !(await isPublicRegistrationAllowed())) {
      res.status(403).json({ error: "Public registration is disabled." });

      return;
    }
  }

    next();
  } catch (error) {
    next(error);
  }
});

// Keep ordinary profile edits from clearing required completion fields or
// changing the verified phone/completion flag directly.
authRouter.use(async (req, res, next) => {
  try {
  if (!req.path.endsWith("/update-user") || !req.body || typeof req.body !== "object") {
    next();

    return;
  }

  const serverManaged = ["profileCompleted", "phoneNumber", "role", "banned", "termsAcceptedAt", "termsVersion", "email", "password"];

  if (serverManaged.some((field) => field in req.body)) {
    res.status(400).json({ error: "This field requires a dedicated secure operation." });

    return;
  }

  const fields = z.object({
    name: z.string().trim().min(2).optional(),
    username: z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,30}$/).optional(),
    lot: z.string().trim().optional(),
    houseNo: z.string().trim().optional(),
    street: z.string().trim().optional(),
    barangay: z.string().trim().min(1).optional(),
    city: z.string().trim().min(1).optional(),
    stateOrProvince: z.string().trim().min(1).optional(),
    zipCode: z.string().trim().regex(/^\d{4}$/).optional(),
  }).safeParse(req.body);

  if (!fields.success) {
    res.status(400).json({ error: "Invalid profile update." });

    return;
  }

  if (fields.data.username) {
    const session = await auth.api.getSession({
      headers: req.headers as Headers | unknown as Record<string, string>,
    });

    if (!session?.user) {
      res.status(401).json({ error: "Unauthorized" });

      return;
    }

    const duplicate = await db
      .select({ id: user.id })
      .from(user)
      .where(and(
        ne(user.id, session.user.id),
        sql`lower(trim(${user.username})) = ${fields.data.username}`,
      ))
      .limit(1);

    if (duplicate.length) {
      res.status(409).json({ error: "Username is already in use." });

      return;
    }
  }

    req.body = fields.data;
    next();
  } catch (error) {
    next(error);
  }
});

authRouter.use((req: Request, res: Response, next: NextFunction) => {
  const orig = req.headers.origin;
  let mobileOrigin = !orig;

  if (orig) {
    try {
      const url = new URL(orig);
      const octets = url.hostname.split(".").map(Number);

      const lanIpv4 =
        octets.length === 4 &&
        octets.every((value) => Number.isInteger(value) && value >= 0 && value <= 255) &&
        (octets[0] === 10 || (octets[0] === 192 && octets[1] === 168));

      mobileOrigin =
        url.protocol === "exp:" ||
        url.protocol === "ecochain:" ||
        (url.protocol === "http:" &&
          (lanIpv4 ||
            (url.hostname === "localhost" && url.port.startsWith("808"))));
    } catch {
      mobileOrigin = false;
    }
  }

  if (mobileOrigin) {
    req.headers.origin = "http://localhost:5173";
  }

  next();
});

authRouter.get("/status/me", getStatus);

authRouter.all("/*", toNodeHandler(auth));
