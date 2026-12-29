// Runs before every build, so the live database always matches the code.
import pg from "pg";
import { migrate } from "../src/db/migrate.mjs";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || process.env.POSTGRES_URL;
if (!url) {
  console.log("No DATABASE_URL, so there is no hosted database to update. (Locally the app updates its own.)");
} else {
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    const ran = await migrate({ exec: (s) => client.query(s), rows: async (s) => (await client.query(s)).rows });
    console.log(ran.length ? `Database updated: ${ran.join(", ")}` : "Database already up to date.");
  } finally {
    await client.end();
  }
}
