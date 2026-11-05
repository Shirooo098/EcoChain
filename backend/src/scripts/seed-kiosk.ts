import "dotenv/config";
import { randomUUID } from "crypto";
import { db } from "../lib/db";
import { kiosk } from "../lib/schema";
import { createHash } from "crypto";
import { requireEnv } from "../lib/required-env";
import { eq } from "drizzle-orm";

async function seedKiosk() {
  const apiKey = requireEnv("KIOSK_API_KEY");
  const existing = await db.select().from(kiosk).limit(1);

  if (existing.length > 0) {
    if (!existing[0].apiKeyHash)
      await db
        .update(kiosk)
        .set({ apiKeyHash: createHash("sha256").update(apiKey).digest("hex") })
        .where(eq(kiosk.id, existing[0].id));
    console.log("Kiosk already seeded, skipping.");

    return;
  }

  // Same address currently hardcoded in mobile/components/home/locationCard.tsx.
  // latitude/longitude left null — the mobile app geocodes this address on
  // first load and caches the result, same as it did before this feature.
  // If you have the exact coordinates, set them here (or via drizzle-kit
  // studio afterward) to skip runtime geocoding entirely.
  await db.insert(kiosk).values({
    id: randomUUID(),
    name: "G. Fernando St., Marikina City",
    address: "J4R3+29W, G. Fernando St, Marikina, 1800 Metro Manila",
    latitude: null,
    longitude: null,
    openTime: "08:00",
    closeTime: "17:00",
    apiKeyHash: createHash("sha256").update(apiKey).digest("hex"),
  });

  console.log("Seeded the initial kiosk.");
}

seedKiosk()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
