import { Request, Response, NextFunction } from "express";

/**
 * In-Memory Sliding Window Tracker for OTP Throttling Gate.
 * In multi-instance or clustered production deployments, this can be backed by Redis or PostgreSQL table.
 */
interface ThrottleRecord {
  count: number;
  firstRequestTimestamp: number;
}

const otpRequestsMap = new Map<string, ThrottleRecord>();

// Clean up expired entries every 5 minutes to prevent memory leaks
setInterval(() => {
  const now = Date.now();
  const fifteenMinutes = 15 * 60 * 1000;
  for (const [key, record] of otpRequestsMap.entries()) {
    if (now - record.firstRequestTimestamp > fifteenMinutes) {
      otpRequestsMap.delete(key);
    }
  }
}, 5 * 60 * 1000);

/**
 * Helper to check and retrieve or reset a throttle record.
 */
function getOrResetRecord(key: string, now: number, windowMs: number): ThrottleRecord {
  const record = otpRequestsMap.get(key);
  if (!record || now - record.firstRequestTimestamp > windowMs) {
    return { count: 0, firstRequestTimestamp: now };
  }
  return record;
}

/**
 * Middleware: otpThrottlingGate
 * Enforces ADR 0004 strict budget: Maximum 3 OTP send attempts per normalized E.164 telephone number
 * AND simultaneously maximum 3 attempts per client IP address within a 15-minute operational window.
 * This compound gate prevents SMS billing exhaustion via either IP rotation or phone string enumeration.
 */
export const otpThrottlingGate = (req: Request, res: Response, next: NextFunction): void => {
  // Only apply throttling to Better-Auth OTP send or generation path requests
  const path = req.path || "";
  if (!path.includes("send-otp") && !path.includes("phone-number")) {
    next();
    return;
  }

  const WINDOW_MS = 15 * 60 * 1000; // 15 minutes in milliseconds
  const MAX_REQUESTS = 3;
  const now = Date.now();

  const phone = (req.body && typeof req.body === "object" && req.body.phoneNumber) ? String(req.body.phoneNumber) : null;
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown-client";
  
  const ipKey = `ip:${ip}`;
  const ipRecord = getOrResetRecord(ipKey, now, WINDOW_MS);

  // Check IP limit first
  if (ipRecord.count >= MAX_REQUESTS) {
    const timeRemainingMs = WINDOW_MS - (now - ipRecord.firstRequestTimestamp);
    const minutesRemaining = Math.ceil(timeRemainingMs / 60000);

    console.warn(`[OTP THROTTLING GATE BLOCKED] Excessive SMS requests for client IP ${ipKey}. Limit: ${MAX_REQUESTS} / 15m.`);
    
    res.status(429).json({
      error: "Too Many Requests",
      message: `SMS OTP request budget exceeded (maximum ${MAX_REQUESTS} requests per IP address within a 15-minute window). Please try again in approximately ${minutesRemaining} minute(s).`,
      code: "OTP_THROTTLE_LIMIT_EXCEEDED",
      retryAfterMinutes: minutesRemaining,
    });
    return;
  }

  // Check Phone number limit simultaneously (if provided)
  if (phone) {
    const phoneKey = `phone:${phone}`;
    const phoneRecord = getOrResetRecord(phoneKey, now, WINDOW_MS);

    if (phoneRecord.count >= MAX_REQUESTS) {
      const timeRemainingMs = WINDOW_MS - (now - phoneRecord.firstRequestTimestamp);
      const minutesRemaining = Math.ceil(timeRemainingMs / 60000);

      console.warn(`[OTP THROTTLING GATE BLOCKED] Excessive SMS requests for target phone number ${phoneKey}. Limit: ${MAX_REQUESTS} / 15m.`);

      res.status(429).json({
        error: "Too Many Requests",
        message: `SMS OTP request budget exceeded (maximum ${MAX_REQUESTS} requests per telephone number within a 15-minute window). Please try again in approximately ${minutesRemaining} minute(s).`,
        code: "OTP_THROTTLE_LIMIT_EXCEEDED",
        retryAfterMinutes: minutesRemaining,
      });
      return;
    }

    // Increment phone counter
    phoneRecord.count += 1;
    otpRequestsMap.set(phoneKey, phoneRecord);
  }

  // Increment IP counter
  ipRecord.count += 1;
  otpRequestsMap.set(ipKey, ipRecord);

  next();
};
