import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { DatabaseNotConfiguredError } from "@/config/env";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;
type Sql = ReturnType<typeof postgres>;

type GlobalDb = {
  __verszSql?: Sql;
  __verszDb?: Database;
};

const globalForDb = globalThis as unknown as GlobalDb;

/**
 * Creates the connection lazily so that builds and static marketing pages never
 * require a database. `prepare: false` keeps us compatible with Neon's pooled
 * (PgBouncer) endpoint, which does not support named prepared statements.
 */
export function getDb(): Database {
  if (globalForDb.__verszDb) return globalForDb.__verszDb;

  const url = process.env.DATABASE_URL;
  if (!url) throw new DatabaseNotConfiguredError();

  const sql = postgres(url, {
    max: process.env.NODE_ENV === "production" ? 10 : 5,
    idle_timeout: 20,
    connect_timeout: 15,
    prepare: false,
    onnotice: () => {},
  });

  const db = drizzle(sql, { schema, casing: "snake_case" });

  globalForDb.__verszSql = sql;
  globalForDb.__verszDb = db;

  return db;
}

/** Close the pool. Used by scripts and tests, not by request handlers. */
export async function closeDb(): Promise<void> {
  if (globalForDb.__verszSql) {
    await globalForDb.__verszSql.end({ timeout: 5 });
    globalForDb.__verszSql = undefined;
    globalForDb.__verszDb = undefined;
  }
}

export { schema };
