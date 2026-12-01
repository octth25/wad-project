import { randomUUID } from "node:crypto";
import { migrate } from "../../db/migrate.mjs";
import { createPool } from "../../src/db.mjs";

export async function isolatedDatabase(t, config) {
  const schema = `test_${randomUUID().replaceAll("-", "")}`;
  const admin = createPool(config);
  let pool;
  let created = false;
  t.after(async () => {
    try {
      if (pool) await pool.end();
      if (created) await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    } finally {
      await admin.end();
    }
  });
  // The identifier is generated above from a UUID, never accepted from a request or config.
  await admin.query(`CREATE SCHEMA ${schema}`);
  created = true;
  pool = createPool(config, { options: `-c search_path=${schema}` });
  await migrate(pool);
  return pool;
}
