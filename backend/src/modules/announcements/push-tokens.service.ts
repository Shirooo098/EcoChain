import { eq } from "drizzle-orm";

// Adjust these two import paths if your project layout differs.
import { db } from "../../lib/db";
import { pushToken } from "../../lib/schema";

export async function registerPushToken(params: {
  userId: string;
  token: string;
  barangay?: string | null;
  platform?: string;
}) {
  const [row] = await db
    .insert(pushToken)
    .values({
      userId: params.userId,
      token: params.token,
      barangay: params.barangay ?? null,
      platform: params.platform ?? null,
    })
    // If this device already registered before (reinstall, re-login, etc.),
    // update it instead of creating a duplicate row.
    .onConflictDoUpdate({
      target: pushToken.token,
      set: {
        userId: params.userId,
        barangay: params.barangay ?? null,
        platform: params.platform ?? null,
        updatedAt: new Date(),
      },
    })
    .returning();

  return row;
}

export async function getPushTokensForTarget(
  target: "all" | "barangay",
  barangay?: string | null
): Promise<string[]> {
  const rows =
    target === "all"
      ? await db.select({ token: pushToken.token }).from(pushToken)
      : await db
          .select({ token: pushToken.token })
          .from(pushToken)
          .where(eq(pushToken.barangay, barangay ?? ""));

  return rows.map((r) => r.token);
}
