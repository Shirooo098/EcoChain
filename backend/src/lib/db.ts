import { Pool as NeonPool } from "@neondatabase/serverless";
import { drizzle as drizzleNeon } from "drizzle-orm/neon-serverless";
import { drizzle as drizzlePg } from "drizzle-orm/node-postgres";
import dotenv from "dotenv";
import * as schema from "./schema";

dotenv.config();

/**
 * Neon Serverless PostgreSQL database connection pool & Drizzle ORM integration.
 * Better-Auth interfaces directly with Drizzle ORM via drizzleAdapter.
 * Uses drizzle-orm/neon-serverless and @neondatabase/serverless in production.
 * When running unit/integration tests (NODE_ENV === "test"), an in-memory PostgreSQL emulator (pg-mem) is instantiated with rowMode array transformation.
 */
let pool: any;
let dbInstance: any;

if (process.env.NODE_ENV === "test") {
  // Use pure TypeScript pg-mem database emulator during tests
  const { newDb } = require("pg-mem");
  const memDb = newDb();

  // Execute PostgreSQL schema migration in memory for Better-Auth & Drizzle
  memDb.public.none(`
    CREATE TABLE IF NOT EXISTS "user" (
      "id" text PRIMARY KEY,
      "name" text NOT NULL,
      "email" text NOT NULL UNIQUE,
      "email_verified" boolean DEFAULT false NOT NULL,
      "image" text,
      "created_at" timestamp NOT NULL,
      "updated_at" timestamp NOT NULL,
      "role" text DEFAULT 'user',
      "banned" boolean DEFAULT false,
      "ban_reason" text,
      "ban_expires" timestamp,
      "phone_number" text UNIQUE,
      "phone_number_verified" boolean DEFAULT false
    );
    CREATE TABLE IF NOT EXISTS "session" (
      "id" text PRIMARY KEY,
      "expires_at" timestamp NOT NULL,
      "token" text NOT NULL UNIQUE,
      "created_at" timestamp NOT NULL,
      "updated_at" timestamp NOT NULL,
      "ip_address" text,
      "user_agent" text,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "impersonated_by" text
    );
    CREATE TABLE IF NOT EXISTS "account" (
      "id" text PRIMARY KEY,
      "account_id" text NOT NULL,
      "provider_id" text NOT NULL,
      "user_id" text NOT NULL REFERENCES "user"("id") ON DELETE CASCADE,
      "access_token" text,
      "refresh_token" text,
      "id_token" text,
      "access_token_expires_at" timestamp,
      "refresh_token_expires_at" timestamp,
      "scope" text,
      "password" text,
      "created_at" timestamp NOT NULL,
      "updated_at" timestamp NOT NULL
    );
    CREATE TABLE IF NOT EXISTS "verification" (
      "id" text PRIMARY KEY,
      "identifier" text NOT NULL,
      "value" text NOT NULL,
      "expires_at" timestamp NOT NULL,
      "created_at" timestamp,
      "updated_at" timestamp
    );
  `);

  const pg = memDb.adapters.createPg();
  pool = new pg.Pool();

  // Interceptor to handle Drizzle ORM's rowMode: "array" and custom types in pg-mem
  const originalQuery = pool.query.bind(pool);
  pool.query = (async (...args: any[]) => {
    let isArrayMode = false;
    if (args[0] && typeof args[0] === "object") {
      if (args[0].rowMode === "array") {
        isArrayMode = true;
        delete args[0].rowMode;
      }
      if ("types" in args[0]) {
        delete args[0].types;
      }
    }
    const result = await originalQuery(...args);
    if (isArrayMode && result && Array.isArray(result.rows) && result.fields) {
      result.rows = result.rows.map((row: Record<string, any>) =>
        result.fields.map((field: any) => row[field.name])
      );
    }
    return result;
  }) as any;

  const originalConnect = pool.connect.bind(pool);
  pool.connect = (async () => {
    const client = await originalConnect();
    const clientQuery = client.query.bind(client);
    client.query = (async (...args: any[]) => {
      let isArrayMode = false;
      if (args[0] && typeof args[0] === "object") {
        if (args[0].rowMode === "array") {
          isArrayMode = true;
          delete args[0].rowMode;
        }
        if ("types" in args[0]) {
          delete args[0].types;
        }
      }
      const result = await clientQuery(...args);
      if (isArrayMode && result && Array.isArray(result.rows) && result.fields) {
        result.rows = result.rows.map((row: Record<string, any>) =>
          result.fields.map((field: any) => row[field.name])
        );
      }
      return result;
    }) as any;
    return client;
  }) as any;

  dbInstance = drizzlePg(pool as any, { schema });

  const origInsert = dbInstance.insert.bind(dbInstance);
  (dbInstance as any).insert = (table: any) => {
    const qb = origInsert(table);
    const origValues = (qb as any).values.bind(qb);
    (qb as any).values = (val: any) => {
      console.log('DEBUG INSERT VALUES:', JSON.stringify(val));
      return origValues(val);
    };
    return qb;
  };
} else {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.warn("WARNING: DATABASE_URL is not set in environment variables. Database connections will fail.");
  }
  pool = new NeonPool({
    connectionString,
    ssl: true, // Required for Neon Serverless pool SSL connection
  });
  pool.on("error", (err: any) => {
    console.error("Unexpected error on idle Neon database client", err);
  });
  dbInstance = drizzleNeon(pool, { schema });
}

export const dbPool = pool;
export const db = dbInstance;
