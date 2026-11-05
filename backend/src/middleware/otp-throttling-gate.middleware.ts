import { Request, Response, NextFunction } from "express";
import { sql } from "drizzle-orm";
import { normalizePhoneNumber } from "../lib/phone";
import { db } from "../lib/db";

interface ThrottleRecord { count: number; firstRequestTimestamp: Date }

/** Atomically increments a shared fixed-window counter in PostgreSQL. */
async function incrementThrottle(key: string, now: Date): Promise<ThrottleRecord> {
  const result = await db.execute(sql`
    WITH cleanup AS (
      DELETE FROM "otp_throttle"
      WHERE "window_start" <= CAST(${now} AS TIMESTAMP) - INTERVAL '15 minutes'
        AND "key" <> ${key}
    )
    INSERT INTO "otp_throttle" ("key", "count", "window_start")
    VALUES (${key}, 1, ${now})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "otp_throttle"."window_start" <= CAST(${now} AS TIMESTAMP) - INTERVAL '15 minutes'
        THEN 1 ELSE "otp_throttle"."count" + 1 END,
      "window_start" = CASE WHEN "otp_throttle"."window_start" <= CAST(${now} AS TIMESTAMP) - INTERVAL '15 minutes'
        THEN ${now} ELSE "otp_throttle"."window_start" END
    RETURNING "count", "window_start"
  `);

  const row = (result.rows as Array<{ count: number | string; window_start: Date | string }>)[0];

  return { count: Number(row.count), firstRequestTimestamp: new Date(row.window_start) };
}

/** Enforces phone/IP (3) and kiosk (30) OTP budgets over a 15-minute window. */
export const otpThrottlingGate = (req: Request, res: Response, next: NextFunction): void => {
  void runOtpThrottlingGate(req, res, next).catch(next);
};

async function runOtpThrottlingGate(req: Request, res: Response, next: NextFunction): Promise<void> {
  const path = req.path || "";

  if (!path.includes("send-otp") && !path.includes("phone-number")) {
    next();

    return;
  }

  const WINDOW_MS = 15 * 60 * 1000;
  const MAX_REQUESTS = 3;
  const now = new Date();
  const rawPhone = req.body && typeof req.body === "object" && req.body.phoneNumber ? String(req.body.phoneNumber) : "";
  const phone = normalizePhoneNumber(rawPhone);

  if (phone && req.body && typeof req.body === "object") req.body.phoneNumber = phone;
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown-client";
  const kioskId = String(req.kioskId ?? "").trim();

  if (kioskId && path.includes("/auth/send-otp")) {
    const kioskRecord = await incrementThrottle(`kiosk:${kioskId}`, now);

    if (kioskRecord.count > 30) {
      const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (Date.now() - kioskRecord.firstRequestTimestamp.getTime())) / 1000));
      const minutesRemaining = Math.ceil(retryAfterSeconds / 60);
      res.setHeader("Retry-After", String(retryAfterSeconds));
      res.status(429).json({
        error: "Too Many Requests",
        message: `Kiosk OTP request budget exceeded (maximum 30 requests within a 15-minute window). Please try again in approximately ${minutesRemaining} minute(s).`,
        code: "OTP_THROTTLE_LIMIT_EXCEEDED",
        retryAfterMinutes: minutesRemaining,
        retryAfterSeconds,
      });

      return;
    }

    if (phone) {
      const phoneRecord = await incrementThrottle(`phone:${phone}`, now);

      if (phoneRecord.count > MAX_REQUESTS) {
        const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (Date.now() - phoneRecord.firstRequestTimestamp.getTime())) / 1000));
        const minutesRemaining = Math.ceil(retryAfterSeconds / 60);
        res.setHeader("Retry-After", String(retryAfterSeconds));
        res.status(429).json({
          error: "Too Many Requests",
          message: `SMS OTP request budget exceeded (maximum ${MAX_REQUESTS} requests per telephone number within a 15-minute window). Please try again in approximately ${minutesRemaining} minute(s).`,
          code: "OTP_THROTTLE_LIMIT_EXCEEDED",
          retryAfterMinutes: minutesRemaining,
          retryAfterSeconds,
        });

        return;
      }
    }

    next();

    return;
  }

  const ipRecord = await incrementThrottle(`ip:${ip}`, now);

  if (ipRecord.count > MAX_REQUESTS) {
    const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (Date.now() - ipRecord.firstRequestTimestamp.getTime())) / 1000));
    const minutesRemaining = Math.ceil(retryAfterSeconds / 60);
    res.setHeader("Retry-After", String(retryAfterSeconds));
    res.status(429).json({
      error: "Too Many Requests",
      message: `SMS OTP request budget exceeded (maximum ${MAX_REQUESTS} requests per IP address within a 15-minute window). Please try again in approximately ${minutesRemaining} minute(s).`,
      code: "OTP_THROTTLE_LIMIT_EXCEEDED",
      retryAfterMinutes: minutesRemaining,
      retryAfterSeconds,
    });

    return;
  }

  if (phone) {
    const phoneRecord = await incrementThrottle(`phone:${phone}`, now);

    if (phoneRecord.count > MAX_REQUESTS) {
      const retryAfterSeconds = Math.max(1, Math.ceil((WINDOW_MS - (Date.now() - phoneRecord.firstRequestTimestamp.getTime())) / 1000));
      const minutesRemaining = Math.ceil(retryAfterSeconds / 60);
      res.setHeader("Retry-After", String(retryAfterSeconds));
      res.status(429).json({
        error: "Too Many Requests",
        message: `SMS OTP request budget exceeded (maximum ${MAX_REQUESTS} requests per telephone number within a 15-minute window). Please try again in approximately ${minutesRemaining} minute(s).`,
        code: "OTP_THROTTLE_LIMIT_EXCEEDED",
        retryAfterMinutes: minutesRemaining,
        retryAfterSeconds,
      });

      return;
    }
  }

  next();
}
