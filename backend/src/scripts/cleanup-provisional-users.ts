import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "../lib/db";
import { account, user } from "../lib/schema";
import { evaluateMobileAccess, getMobileProfileMissing } from "../lib/mobile-access";

async function main() {
  const users = await db.select().from(user);
  const credentials = await db.select({ userId: account.userId }).from(account).where(sql`${account.providerId} = 'credential'`);
  const credentialIds = new Set(credentials.map(({ userId }) => userId));
  const changes: { id: string; profileCompleted: boolean }[] = [];
  const aggregate = new Map<string, number>();

  for (const candidate of users) {
    const hasCredential = credentialIds.has(candidate.id);
    const access = evaluateMobileAccess(candidate, hasCredential);
    const missing = getMobileProfileMissing(candidate, hasCredential);
    const desired = access.state === "FULL_ACCESS";
    aggregate.set(`state:${access.state}`, (aggregate.get(`state:${access.state}`) ?? 0) + 1);

    for (const reason of missing) aggregate.set(`missing:${reason}`, (aggregate.get(`missing:${reason}`) ?? 0) + 1);

    if (candidate.profileCompleted !== desired) changes.push({ id: candidate.id, profileCompleted: desired });
  }

  console.log(JSON.stringify({ mode: process.argv.includes("--apply") ? "apply" : "dry-run", aggregate: Object.fromEntries(aggregate), changes: changes.length }));

  if (!process.argv.includes("--apply") || !changes.length) return;
  await db.transaction(async (tx) => {
    for (const change of changes) {
      await tx.update(user).set({ profileCompleted: change.profileCompleted }).where(sql`${user.id} = ${change.id}`);
    }
  });
  console.log(`Applied completion-drift repair to ${changes.length} user(s).`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
