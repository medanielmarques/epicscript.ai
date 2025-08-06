import { env } from "@/env"
import * as schema from "@/server/db/schema"
import { drizzle } from "drizzle-orm/node-postgres"
import pg from "pg"

const { Pool } = pg

/**
 * Cache the database connection in development. This avoids creating a new connection on every HMR
 * update.
 */
const globalForDb = globalThis as unknown as {
  pool: pg.Pool
}

export const pool =
  globalForDb.pool ??
  new Pool({
    connectionString: env.DATABASE_URL,
  })

if (env.NODE_ENV !== "production") globalForDb.pool = pool

export const db = drizzle(pool, { schema })
