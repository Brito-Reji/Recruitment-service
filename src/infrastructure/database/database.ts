import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { logger } from "../logging/logger.ts";

export function createDatabase(connectionString: string) {
  const pool = new Pool({ connectionString });
  pool.on("error", () => logger.error("PostgreSQL pool error"));
  return drizzle(pool);
}
