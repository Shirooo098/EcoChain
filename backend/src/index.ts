import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

console.log("=== Environment Variables Check ===");
console.log("DATABASE_URL:", !!process.env.DATABASE_URL ? "✅ Loaded" : "❌ Missing");
console.log("PORT:", process.env.PORT ? `✅ Loaded (${process.env.PORT})` : "⚠️ Using Default (5000)");
console.log("FRONTEND_URL:", process.env.FRONTEND_URL ? `✅ Loaded (${process.env.FRONTEND_URL})` : "⚠️ Using Default");
console.log("===================================");

import { authRouter } from "./routes/auth.routes";
import { protectedRouter } from "./routes/protected.routes";
import avatarRoutes from "./routes/avatar";
import rewardsRoutes from "./routes/rewards.routes";
const app = express();
const PORT = process.env.PORT || 5000;

/**
 * CORS Configuration:
 * Allows web browser apps to pass authentication cookies seamlessly, while opening access to mobile application schemes and bearer headers.
 */
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || "http://localhost:3000",
    "http://localhost:5173", "http://localhost:8081"
    // Mobile apps natively making HTTP requests won't trigger typical CORS issues,
    // but configuring origin ensures headers like Authorization are allowed.
  ],
  credentials: true, // Required for Web cookie authentication
  allowedHeaders: ["Content-Type", "Authorization"],
  exposedHeaders: ["set-auth-token"], // Crucial for Mobile Bearer Tokens
}));

/**
 * Mount Better-Auth Routes directly before generic Express JSON parser if necessary,
 * or let Express parse typical payload bodies. Better-Auth v1 compatible with JSON body parsing.
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Primary Authentication Routes (/api/auth/*)
app.use("/api/auth", authRouter);

// Protected Domain API Routes (/api/v1/*) gated by Auth & verified SMS OTP
app.use("/api/v1/rewards", rewardsRoutes);  
app.use("/api/v1", protectedRouter);        

// Avatar Routes
app.use("/api", avatarRoutes);

// Base Health Check Endpoint
app.get("/health", (req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "EcoChain Backend API",
    database: "Neon PostgreSQL (Direct Pool)",
    auth: "Better-Auth (Web & Mobile supported)",
    timestamp: new Date().toISOString(),
  });
});

// Global Error Handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error("Unhandled Application Error:", err.stack);
  res.status(500).json({ error: "Internal Server Error", message: err.message });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`🚀 EcoChain Backend API server running on port ${PORT}`);
    console.log(`🔒 Better-Auth mounted at: http://localhost:${PORT}/api/auth`);
    console.log(`📱 Supports Web Cookies & Mobile Bearer Tokens`);
  });
}

export default app;
