import dotenv from "dotenv";
import { eq } from "drizzle-orm";
import { db, pool } from "../lib/db";
import { user } from "../lib/schema";
import { auth } from "../lib/auth";

dotenv.config();

/**
 * Role Bootstrapping Script (ADR / CONTEXT standard)
 * 
 * Initializes the initial system Admin entity during infrastructure deployment
 * or local setup via command-line script (`pnpm seed:admin`).
 * Client-side self-promotion into administrative roles is strictly prohibited.
 */
async function seedAdmin() {
  console.log("🚀 [Role Bootstrapping] Initializing system Admin entity...");

  if (!process.env.DATABASE_URL) {
    console.error("❌ [Role Bootstrapping Error] DATABASE_URL is not defined in environment variables or .env file.");
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL || "admin@ecochain.org";
  const adminPassword = process.env.ADMIN_PASSWORD || "EcoChainAdmin2026!";
  const adminName = process.env.ADMIN_NAME || "System Administrator";
  // Must conform to canonical E.164 Normalization standard (e.g. +639000000000)
  const adminPhone = process.env.ADMIN_PHONE || "+639000000000";

  try {
    console.log(`🔍 Checking existing database records for account: ${adminEmail}`);
    const [existingUser] = await db.select().from(user).where(eq(user.email, adminEmail)).limit(1);

    if (existingUser) {
      console.log(`ℹ️ User record found (${existingUser.id}). Ensuring root operational permissions...`);
      await db
        .update(user)
        .set({
          role: "admin",
          emailVerified: true,
          phoneNumber: existingUser.phoneNumber || adminPhone,
          phoneNumberVerified: true,
        })
        .where(eq(user.email, adminEmail));

      console.log(`✅ [Role Bootstrapping] Account (${adminEmail}) successfully promoted to 'admin' role and marked verified.`);
    } else {
      console.log(`🌱 Creating new Admin entity via Better-Auth authentication engine...`);
      
      // Register account using Better-Auth email provider
      const signUpRes = await auth.api.signUpEmail({
        body: {
          email: adminEmail,
          password: adminPassword,
          name: adminName,
        },
      });

      if (!signUpRes) {
        throw new Error("Better-Auth signUpEmail returned void/empty response.");
      }

      // Elevate assigned role to 'admin' and bypass Verification Trap by setting verified flags
      await db
        .update(user)
        .set({
          role: "admin",
          emailVerified: true,
          phoneNumber: adminPhone,
          phoneNumberVerified: true,
        })
        .where(eq(user.email, adminEmail));

      console.log(`🎉 [Role Bootstrapping Success] Initial Admin account initialized!`);
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Role: admin`);
      console.log(`   Verification: Verified (Email & SMS OTP Gates cleared)`);
    }
  } catch (error: any) {
    console.error("❌ [Role Bootstrapping Failure] Unable to seed admin entity:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedAdmin();
