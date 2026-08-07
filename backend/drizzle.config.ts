import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";

dotenv.config();

// Using push-only workflow (drizzle-kit push).
// No migration files are generated. Run `pnpm db:push` to sync schema changes to the database.
// `verbose: true` prints every planned SQL statement before applying — prevents surprise data loss.
export default defineConfig({
  schema: "./src/lib/schema.ts",
  dialect: "postgresql",
  verbose: true,
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://user:password@ep-example-123456.us-east-2.aws.neon.tech/ecochain",
  },
});
