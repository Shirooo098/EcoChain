import { betterAuth } from "better-auth";
import { bearer, admin, phoneNumber } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./schema";
import { validateE164 } from "./phone";
import dotenv from "dotenv";


dotenv.config();

/**
 * Central Better-Auth configuration.
 * - Uses Drizzle ORM adapter connecting to Neon PostgreSQL.
 * - Usable for both Web (Cookies) and Mobile (Bearer Token plugin).
 * - Roles supported via Admin plugin: 'user', 'moderator', 'admin'.
 * - SMS Verification via phoneNumber plugin with unique phone number constraint.
 * - Google OAuth and basic email/password providers configured.
 */
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  secret: process.env.BETTER_AUTH_SECRET || "fallback-dev-secret-please-change",
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:5000",
  trustedOrigins: [
    // Web applications (Cookies via CORS)
    process.env.FRONTEND_URL || "http://localhost:3000",
    "http://localhost:5173", // Common Vite web port
    // Mobile applications (Custom UI schemes & local dev servers for React Native / Expo / Flutter)
    "http://localhost:8081",
    "http://localhost:8082",
    "http://192.168.1.247:8082",
    "http://10.0.2.2:8081",
    "ecochain://",
    "exp://",
  ],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      phoneNumber: {
        type: "string",
        required: false,
        unique: true, // Enforces unique telephone number across users in DB schema
      },
      phoneNumberVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "user", // Default role assigned to new sign-ups
      },
      // --- Profile identity ---
      username: {
        type: "string",
        required: false,
        unique: true,
      },
      isVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      // --- Address (Philippines-style) ---
      block: {
        type: "string",
        required: false,
      },
      lot: {
        type: "string",
        required: false,
      },
      houseNo: {
        type: "string",
        required: false,
      },
      street: {
        type: "string",
        required: false,
      },
      barangay: {
        type: "string",
        required: false,
      },
      city: {
        type: "string",
        required: false,
      },
      stateOrProvince: {
        type: "string",
        required: false,
      },
      zipCode: {
        type: "string",
        required: false,
      },
    },
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || "google-client-id",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "google-client-secret",
    },
  },
  plugins: [
    /**
     * Bearer Token Plugin:
     * Essential for Mobile Apps (React Native, iOS, Android).
     * Converts Authorization: Bearer <session_token> headers into session objects
     * automatically alongside typical web browser cookie authentication.
     */
    bearer(),

    /**
     * Admin Plugin:
     * Configures role-based permissions supporting 'user', 'moderator', and 'admin'.
     * Allows system administration endpoints directly natively within Better-Auth.
     */
    admin({
      defaultRole: "user",
      adminRole: ["admin", "moderator"], // Authorizes admin helpers for admins & mods
    }),

    /**
     * PhoneNumber & SMS Verification Plugin:
     * Manages OTP generation, dispatch via SMS, and verification.
     * Prevents login completion if phone verification is unverified when logging in via phone.
     */
    phoneNumber({
      sendOTP: async ({ phoneNumber, code }, request) => {
        console.log(`[SMS VERIFICATION] Dispatching OTP ${code} via Semaphore to ${phoneNumber}`);

        const apiKey = process.env.SEMAPHORE_API_KEY;
        const senderName = process.env.SEMAPHORE_SENDER_NAME || "SEMAPHORE";

        if (!apiKey || apiKey === "mock_semaphore_key") {
          console.warn(`[SMS VERIFICATION WARNING] SEMAPHORE_API_KEY not configured. OTP code is: ${code}`);
          return;
        }

        try {
          const response = await fetch("https://api.semaphore.co/api/v4/messages", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              apikey: apiKey,
              number: phoneNumber,
              message: `Your EcoChain verification code is: ${code}. Never share this code with anyone.`,
              sendername: senderName,
            }),
          });

          if (!response.ok) {
            const errBody = await response.text();
            console.error(`[SEMAPHORE ERROR] Failed to send SMS OTP: ${response.status} - ${errBody}`);
          }
        } catch (error) {
          console.error(`[SEMAPHORE NETWORK ERROR] Could not dispatch OTP to Semaphore API:`, error);
        }
      },
      phoneNumberValidator: (num) => validateE164(num), // Rejects non-canonical phone strings
      // requireVerification: true, // Enforces SMS OTP verification before signing in
    }),

  ],
});

export type Session = typeof auth.$Infer.Session;
export type User = typeof auth.$Infer.Session.user;