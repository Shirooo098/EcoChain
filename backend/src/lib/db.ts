import dotenv from "dotenv";
import { Pool } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-serverless";
import * as schema from "./schema.js";

dotenv.config();
console.log("DB URL loaded:", !!process.env.DATABASE_URL);

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

pool.on("error", (err) =>
    console.error("Unexpected error on idle Neon client:", err)
);

export const db = drizzle(pool, { schema });