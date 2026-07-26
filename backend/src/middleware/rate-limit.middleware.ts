import { Request, Response, NextFunction } from "express";

/**
 * In-Memory Sliding Window Tracker for OTP Throttling Gate.
 * In multisteled/clustered production deployments, this can be seamlessly backed by Redis or Neon DB table.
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
 * Middleware: otpThrottlingGate
 * Enforces a strict budget: Maximum 3 OTP send attempts per normalized E.164 telephone number 
 * (or fallback client IP address) within a 15-minute operational window.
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

  // Identify tracker key primarily by normalized E.164 phone number or fallback to client IP
  const phone = (req.body && typeof req.body === "object" && req.body.phoneNumber) ? String(req.body.phoneNumber) : null;
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown-client";
  const throttleKey = phone ? `phone:${phone}` : `ip:${ip}`;

  const currentRecord = otpRequestsMap.get(throttleKey);

  if (!currentRecord || (now - currentRecord.firstRequestTimestamp) > WINDOW_MS) {
    // Start a fresh 15-minute window
    otpRequestsMap.set(throttleKey, {
      count: 1,
      firstRequestTimestamp: now,
    });
    next();
    return;
  }

  if (currentRecord.count >= MAX_REQUESTS) {
    const timeRemainingMs = WINDOW_MS - (now - currentRecord.firstRequestTimestamp);
    const minutesRemaining = Math.ceil(timeRemainingMs / 60000);

    console.warn(`[OTP THROTTLING GATE BLOCKED] Excessive SMS requests for key ${throttleKey}. Limit: ${MAX_REQUESTS} / 15m.`);
    
    res.status(429).json({
      error: "Too Many Requests",
      message: `SMS OTP request budget exceeded (maximum ${MAX_REQUESTS} requests per 15-minute window). Please try again in approximately ${minutesRemaining} minute(s).`,
      code: "OTP_THROTTLE_LIMIT_EXCEEDED",
      retryAfterMinutes: minutesRemaining,
    });
    return;
  }

  // Increment attempt counter within existing window
  currentRecord.count += 1;
  otpRequestsMap.set(throttleKey, currentRecord);
  next();
};
