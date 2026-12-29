import "server-only";
import type { NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "./migrate.mjs";
import * as schema from "./schema";

type Db = NodePgDatabase<typeof schema>;
const store = globalThis as unknown as { portfolioDb?: Promise<Db> };
const url = () => process.env.DATABASE_URL || process.env.POSTGRES_URL;

/** False only on Vercel before a database is connected. */
export const hasDatabase = () => Boolean(url()) || !process.env.VERCEL;

export function getDb(): Promise<Db> {
  store.portfolioDb ??= connect().catch((error) => {
    store.portfolioDb = undefined;
    throw error;
  });
  return store.portfolioDb;
}

async function connect(): Promise<Db> {
  const connectionString = url();
  if (connectionString) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    return drizzle(new Pool({ connectionString, max: 3, idleTimeoutMillis: 5000 }), { schema });
  }
  // No hosted database: use PGlite, a real Postgres that runs inside Node and saves to .data.
  const { mkdirSync } = await import("node:fs");
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  mkdirSync(".data", { recursive: true });
  const client = await PGlite.create(".data/pg");
  await migrate({ exec: (s) => client.exec(s), rows: async (s) => (await client.query(s)).rows });
  return drizzle(client, { schema }) as unknown as Db;
}
