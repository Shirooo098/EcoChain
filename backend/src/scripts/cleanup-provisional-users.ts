import "dotenv/config";
import { sql } from "drizzle-orm";
import { db } from "../lib/db";
async function main() {
  const result = await db.execute(
    sql`DELETE FROM "user" u WHERE u.profile_completed = false AND u.created_at < NOW() - INTERVAL '30 days' AND COALESCE(u.points_balance, 0) = 0 AND NOT EXISTS (SELECT 1 FROM submission s WHERE s.user_id = u.id)`,
  );
  console.log(`Removed ${result.rowCount ?? 0} provisional user(s).`);
}
main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
