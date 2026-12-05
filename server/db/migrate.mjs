import { readdir, readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { loadConfig } from "../src/config.mjs";
import { createPool, withTransaction } from "../src/db.mjs";

const directory = new URL("./migrations/", import.meta.url);

export async function migrate(pool) {
  const names = (await readdir(directory))
    .filter((name) => /^\d{3}-[a-z0-9-]+\.sql$/.test(name))
    .sort();
  await withTransaction(pool, async (db) => {
    // Serialize migration runs in the same schema, including initial creation of the ledger.
    await db.query("SELECT pg_advisory_xact_lock(hashtext(current_schema()), 4104)");
    await db.query("CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY)");
    for (const name of names) {
      const { rowCount } = await db.query("SELECT name FROM schema_migrations WHERE name = $1", [
        name,
      ]);
      if (rowCount) continue;
      await db.query(await readFile(new URL(name, directory), "utf8"));
      await db.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
    }
  });
}

export async function runDbCommand(callback) {
  const config = loadConfig();
  const pool = createPool(config);
  try {
    await callback(pool, config);
  } finally {
    await pool.end();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await runDbCommand(migrate)
    .then(() => console.log("Migrations are up to date."))
    .catch((error) => {
      console.error(`Migration failed (${error.code ?? "configuration or migration error"}).`);
      process.exitCode = 1;
    });
}
