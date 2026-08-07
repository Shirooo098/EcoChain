import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";

dotenv.config();

// Using push-only workflow (drizzle-kit push).
// No migration files are generated. Run `pnpm db:push` to sync schema changes to the database.
export default defineConfig({
  schema: "./src/lib/schema.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL || "postgresql://user:password@ep-example-123456.us-east-2.aws.neon.tech/ecochain",
  },
});
