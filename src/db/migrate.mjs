// Runs every .sql file in src/db/migrations once, in name order.
// To change the database: add a new file such as 0002_add_talks.sql. Never edit an old one.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** @param {{ exec(sql: string): Promise<unknown>, rows(sql: string): Promise<any[]> }} db */
export async function migrate(db) {
  const dir = join(process.cwd(), "src/db/migrations");
  const files = readdirSync(dir).filter((f) => /^[\w-]+\.sql$/.test(f)).sort();
  await db.exec("begin");
  try {
    await db.exec("select pg_advisory_xact_lock(726354)"); // two deploys at once take turns
    await db.exec("create table if not exists _migrations (name text primary key, ran_at timestamptz not null default now())");
    const done = new Set((await db.rows("select name from _migrations")).map((r) => r.name));
    const ran = [];
    for (const file of files) {
      if (done.has(file)) continue;
      await db.exec(readFileSync(join(dir, file), "utf8"));
      await db.exec(`insert into _migrations (name) values ('${file}')`);
      ran.push(file);
    }
    await db.exec("commit");
    return ran;
  } catch (error) {
    await db.exec("rollback");
    throw error;
  }
}
