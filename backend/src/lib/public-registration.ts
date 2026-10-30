import { eq } from "drizzle-orm";
import { db } from "./db";
import { systemSettings } from "./schema";

/** The singleton setting controls new phone-first registrations only. */
export async function isPublicRegistrationAllowed(): Promise<boolean> {
  const rows = await db
    .select({ enabled: systemSettings.allowPublicRegistration })
    .from(systemSettings)
    .where(eq(systemSettings.id, 1))
    .limit(1);

  return rows[0]?.enabled ?? true;
}
