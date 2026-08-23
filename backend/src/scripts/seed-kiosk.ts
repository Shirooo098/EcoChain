import "dotenv/config";
import { randomUUID } from "crypto";
import { db } from "../lib/db";
import { kiosk } from "../lib/schema";

async function seedKiosk() {
  const existing = await db.select().from(kiosk).limit(1);
  if (existing.length > 0) {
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
  });

  console.log("Seeded the initial kiosk.");
}

seedKiosk()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });