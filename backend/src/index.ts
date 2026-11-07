import "dotenv/config";
import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import { authRouter } from "./modules/auth/auth.routes";
import { registrationRouter } from "./modules/registration/registration.routes";
import { systemSettingsRouter } from "./modules/system-settings/system-settings.routes";
import { protectedRouter } from "./modules/protected";
import { avatarRouter } from "./modules/avatar/avatar.routes";
import {
  rewardsRouter,
  userRewardsRouter,
} from "./modules/rewards/rewards.routes";

import { cartRouter } from "./modules/cart/cart.routes";
import { redemptionsRouter } from "./modules/redemption/redemptions.routes";
import { pointsRouter } from "./modules/points/points.routes";

import { adminRedemptionsRouter } from "./modules/redemption/admin-redemptions.routes";

import { adminKiosksRouter, kiosksRouter } from "./modules/kiosks/kiosks.routes";
import {
  kioskRouter,
  userDepositPassRouter,
} from "./modules/kiosks/kiosk.routes";

import {
  leaderboardRouter,
  adminLeaderboardRouter,
} from "./modules/leaderboard/leaderboard.routes";

import { aboutRouter } from "./modules/about/about.route";

import { privacySettingsRouter } from "./modules/privacy-settings/privacySettings.route";

import { announcementsRouter } from "./modules/announcements/announcement.routes";

import { securityRouter } from "./modules/security/security.route";

import { notificationsRouter } from "./modules/notifications/notifications.routes";
import { userSupportRouter, adminSupportRouter } from "./modules/support/support.routes";
import { rejectCrossSiteCookieWrites } from "./middleware/cross-site.middleware";

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  process.env.FRONTEND_URL || "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:8081",
  // Mobile apps natively making HTTP requests won't trigger typical CORS issues,
  // but configuring origin ensures headers like Authorization are allowed.
];

console.log("=== Environment Variables Check ===");

console.log(
  "DATABASE_URL:",
  !!process.env.DATABASE_URL ? "✅ Loaded" : "❌ Missing",
);

console.log(
  "PORT:",
  process.env.PORT
    ? `✅ Loaded (${process.env.PORT})`
    : "⚠️ Using Default (5000)",
);

console.log(
  "FRONTEND_URL:",
  process.env.FRONTEND_URL
    ? `✅ Loaded (${process.env.FRONTEND_URL})`
    : "⚠️ Using Default",
);

console.log("===================================");

/**
 * CORS Configuration:
 * Allows web browser apps to pass authentication cookies seamlessly, while opening access to mobile application schemes and bearer headers.
 */
app.use(
  cors({
    origin: allowedOrigins,
    credentials: true, // Required for Web cookie authentication
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Kiosk-Id",
      "Idempotency-Key",
      "X-EcoChain-Client",
      "X-EcoChain-Flow",
    ],
    exposedHeaders: ["set-auth-token"], // Crucial for Mobile Bearer Tokens
  }),
);

/**
 * Mount Better-Auth Routes directly before generic Express JSON parser if necessary,
 * or let Express parse typical payload bodies. Better-Auth v1 compatible with JSON body parsing.
 */
app.use(express.json());

app.use(express.urlencoded({ extended: true }));

// Primary Authentication Routes (/api/auth/*)
app.use("/api/auth", authRouter);

// Better Auth checks origins on /api/auth itself; every route below needs this guard.
app.use(rejectCrossSiteCookieWrites(allowedOrigins));

app.use("/api/v1/user/registration", registrationRouter);

app.use("/api/v1/admin/system-settings", systemSettingsRouter);

// Protected Domain API Routes (/api/v1/*) gated by Auth & verified SMS OTP
app.use("/api/v1/rewards", rewardsRouter);

app.use("/api/v1/user/rewards", userRewardsRouter);

app.use("/api/v1/cart", cartRouter);

app.use("/api/v1/redemptions", redemptionsRouter);

app.use("/api/v1/points", pointsRouter);

app.use("/api/v1/admin/redemptions", adminRedemptionsRouter);

// Avatar Routes
app.use("/api", avatarRouter);

app.use("/api/v1/kiosks", kiosksRouter);

app.use("/api/v1/admin/kiosks", adminKiosksRouter);

app.use("/api/v1/kiosk", kioskRouter);

app.use("/api/v1/user", userDepositPassRouter);

app.use("/api/v1/leaderboard", leaderboardRouter);

app.use("/api/v1/admin/leaderboard", adminLeaderboardRouter);

app.use("/api/v1/about", aboutRouter);

app.use("/api/v1/privacy-settings", privacySettingsRouter);

app.use("/api/v1/announcements", announcementsRouter);

app.use("/api/v1/notifications", notificationsRouter);

app.use("/api/v1/user/support", userSupportRouter);

app.use("/api/v1/admin/support", adminSupportRouter);

app.use("/api/v1/security", securityRouter);

app.use("/api/v1", protectedRouter);

// Base Health Check Endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "EcoLekta Backend API",
    database: "Neon PostgreSQL (Direct Pool)",
    auth: "Better-Auth (Web & Mobile supported)",
    timestamp: new Date().toISOString(),
  });
});

// Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Unhandled Application Error:", err.stack);
  res
    .status(500)
    .json({ error: "Internal Server Error", message: err.message });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`🚀 EcoLekta Backend API server running on port ${PORT}`);
    console.log(`🔒 Better-Auth mounted at: http://localhost:${PORT}/api/auth`);
    console.log(`📱 Supports Web Cookies & Mobile Bearer Tokens`);
  });
}

export default app;
