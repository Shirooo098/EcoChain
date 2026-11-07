import { betterAuth } from "better-auth";
import { bearer, admin, phoneNumber } from "better-auth/plugins";
import { defaultAc, adminAc, userAc } from "better-auth/plugins/admin/access";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "./db";
import * as schema from "./schema";
import { normalizePhoneNumber, validateE164 } from "./phone";
import { logSecurityEvent } from "../modules/security/security.controller";
import dotenv from "dotenv";
import { requireEnv } from "./required-env";
import { smsGateway } from "../modules/sms-verification";
import { isPublicRegistrationAllowed } from "./public-registration";
import { createHash } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { evaluateMobileAccess } from "./mobile-access";
import { authRejection, registrationRejection } from "./auth-rejection";

const moderatorRole = defaultAc.newRole({ user: ["ban"], session: [] });

dotenv.config();

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  secret: requireEnv("BETTER_AUTH_SECRET"),
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:5000",
  trustedOrigins: [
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
  // Production web and API are on different sites (pages.dev, onrender.com), so browsers
  // only send the session cookie with these attributes. They need HTTPS, so not in dev.
  advanced:
    process.env.NODE_ENV === "production"
      ? {
          defaultCookieAttributes: {
            sameSite: "none",
            secure: true,
            partitioned: true,
          },
        }
      : undefined,
  emailAndPassword: {
    enabled: true,
  },
  session: {
    additionalFields: {
      registrationPhoneProofAt: { type: "date", required: false, input: false },
      registrationPhoneProofNumber: { type: "string", required: false, input: false },
    },
  },
  user: {
    additionalFields: {
      phoneNumber: {
        type: "string",
        required: false,
        unique: true,
      },
      phoneNumberVerified: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
      },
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
      profileCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      termsAcceptedAt: { type: "date", required: false },
      termsVersion: { type: "string", required: false },
    },
  },
  socialProviders: (() => {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim();

    if (Boolean(clientId) !== Boolean(clientSecret)) {
      throw new Error(
        "GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET must be configured together.",
      );
    }

    return clientId && clientSecret
      ? { google: { clientId, clientSecret } }
      : {};
  })(),
  // Security event logging — appends to security_audit_log rather than
  // touching any existing user/session/account behavior. Only the two
  // events with no duplicate-risk are wired here for now: password change
  // (account.update fires exactly once per real password change, since
  // that's the only thing that touches the credential row's password
  // field) and new session creation. "Email verified" is intentionally
  // left out until a before/after diff can confirm it only fires on the
  // actual false->true transition, not on every unrelated profile update.
  databaseHooks: {
    user: {
      create: {
        before: async (newUser) => {
          if (
            typeof newUser.email === "string" &&
            newUser.email.endsWith("@phone.ecochain.internal")
          ) {
            if (!(await isPublicRegistrationAllowed()))
              throw authRejection("PUBLIC_REGISTRATION_DISABLED");

            return { data: { ...newUser, profileCompleted: false } };
          }
        },
      },
    },
    account: {
      update: {
        after: async (account) => {
          if (account.providerId === "credential") {
            await logSecurityEvent(
              account.userId,
              "password_changed",
              "Password changed",
            );
          }
        },
      },
    },
    session: {
      create: {
        before: async (newSession, context) => {
          if (!context) return;

          const headers = (context as any).request?.headers as
            Headers | undefined;

          const client = headers?.get("x-ecochain-client")?.toLowerCase();
          const flow = headers?.get("x-ecochain-flow")?.toLowerCase();

          const requestPath = (context as any).request?.url
            ? new URL((context as any).request.url).pathname
            : "";

          if (client !== "mobile" && client !== "web")
            throw authRejection("AUTH_CLIENT_REQUIRED");

          if (client === "web" && flow === "registration")
            throw authRejection("WEB_REGISTRATION_FORBIDDEN");

          const current = (
            await db
              .select()
              .from(schema.user)
              .where(eq(schema.user.id, newSession.userId))
              .limit(1)
          )[0];

          if (!current) return false;

          if (
            client === "web" &&
            !["admin", "moderator"].includes(current.role ?? "user")
          )
            throw authRejection("GOVERNANCE_ROLE_REQUIRED");

          if (client === "mobile" && current.role !== "user")
            throw authRejection("MOBILE_USER_REQUIRED");

          if (flow === "registration") {
            const [credential] = await db
              .select({ id: schema.account.id })
              .from(schema.account)
              .where(
                and(
                  eq(schema.account.userId, current.id),
                  eq(schema.account.providerId, "credential"),
                ),
              )
              .limit(1);

            const access = evaluateMobileAccess(current, Boolean(credential));

            if (access.state !== "REGISTRATION_REQUIRED")
              throw registrationRejection(access.state);
            const verifiedPhone = normalizePhoneNumber(current.phoneNumber ?? "");

            if (!requestPath.endsWith("/phone-number/verify") || !verifiedPhone)
              throw authRejection("RECENT_PHONE_PROOF_REQUIRED");

            return {
              data: {
                ...newSession,
                registrationPhoneProofAt: new Date(),
                registrationPhoneProofNumber: verifiedPhone,
              },
            };
          }
        },
        after: async (session) => {
          await logSecurityEvent(
            session.userId,
            "new_device",
            "New device signed in",
          );
        },
      },
    },
  },
  plugins: [
    bearer(),
    admin({
      defaultRole: "user",
      adminRoles: ["admin", "moderator"],
      ac: defaultAc as any,
      roles: { admin: adminAc, moderator: moderatorRole, user: userAc },
    }),
    phoneNumber({
      sendOTP: async ({ phoneNumber, code }) => {
        await smsGateway.sendOTP(phoneNumber, code);
      },
      sendPasswordResetOTP: async ({ phoneNumber, code }) => {
        await smsGateway.sendOTP(
          phoneNumber,
          code,
          "Your EcoLekta password reset code is {{code}}.",
        );
      },
      phoneNumberValidator: (num) => validateE164(num), // Rejects non-canonical phone strings
      signUpOnVerification: {
        getTempEmail: (phoneNumber) =>
          `p-${createHash("sha256").update(phoneNumber).digest("hex")}@phone.ecochain.internal`,
        getTempName: () => "EcoLekta User",
      },
    }),
  ],
});

export type Session = typeof auth.$Infer.Session;

export type User = typeof auth.$Infer.Session.user;
