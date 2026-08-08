import { Router, Request, Response, NextFunction } from "express";
import { toNodeHandler } from "better-auth/node";
import { auth } from "../../lib/auth";
import { requireAuth } from "../../middleware/auth.middleware";
import { normalizePhoneNumber } from "../../lib/phone";
import { otpThrottlingGate } from "../../middleware/otp-throttling-gate.middleware";
import { getStatus } from "./auth.controller";

export const authRouter = Router();

authRouter.use((req: Request, res: Response, next: NextFunction) => {
  if (req.body && typeof req.body === "object" && req.body.phoneNumber && typeof req.body.phoneNumber === "string") {
    const normalized = normalizePhoneNumber(req.body.phoneNumber);
    if (normalized) {
      req.body.phoneNumber = normalized;
    }
  }
  next();
});

authRouter.use(otpThrottlingGate);

authRouter.use((req: Request, res: Response, next: NextFunction) => {
  const orig = req.headers.origin;
  if (
    !orig ||
    orig.startsWith("http://192.168.") ||
    orig.startsWith("http://10.") ||
    orig.startsWith("http://localhost:808") ||
    orig.startsWith("exp://") ||
    orig.startsWith("ecochain://")
  ) {
    req.headers.origin = "http://localhost:5173";
  }
  next();
});

authRouter.all("/*", toNodeHandler(auth));
authRouter.get("/status/me", requireAuth, getStatus);
