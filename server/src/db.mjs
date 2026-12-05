import pg from "pg";

export function createPool(config, overrides = {}) {
  return new pg.Pool({
    connectionString: config.databaseUrl,
    connectionTimeoutMillis: 5000,
    ...overrides,
  });
}

export async function withTransaction(pool, callback) {
  const db = await pool.connect();
  let releaseError;
  try {
    await db.query("BEGIN");
    const result = await callback(db);
    await db.query("COMMIT");
    return result;
  } catch (error) {
    try {
      await db.query("ROLLBACK");
    } catch (rollbackError) {
      releaseError = rollbackError;
    }
    throw error;
  } finally {
    db.release(releaseError);
  }
}
