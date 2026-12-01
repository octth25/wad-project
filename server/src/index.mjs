import { once } from "node:events";
import { createApp } from "./app.mjs";
import { loadConfig } from "./config.mjs";
import { createPool } from "./db.mjs";

async function start() {
  const config = loadConfig();
  const pool = createPool(config);
  let server;
  try {
    await pool.query("SELECT 1");
    server = createApp({ pool, config }).listen(config.port, "0.0.0.0");
    await once(server, "listening");
  } catch {
    await pool.end();
    throw new Error("Could not connect to PostgreSQL or start the HTTP listener. Check DATABASE_URL and PORT.");
  }
  pool.on("error", () => console.error("An idle PostgreSQL connection failed."));
  console.log(`ClubFlow API listening on port ${config.port}.`);
  function close() {
    server.close(async () => { await pool.end(); });
  }
  process.once("SIGINT", close);
  process.once("SIGTERM", close);
}

start().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
