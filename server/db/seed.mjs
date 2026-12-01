import { pathToFileURL } from "node:url";
import { withTransaction } from "../src/db.mjs";
import { migrate, runDbCommand } from "./migrate.mjs";
import { demoAccountsSeed } from "./demo-accounts.mjs";
import { demoCampaignSeed } from "./demo-data.mjs";
import { domainSeedComponents } from "../src/domains.mjs";

export async function seed(pool, config, { profile = "standard", components = [] } = {}) {
  if (!["standard", "first-run"].includes(profile)) throw new Error("Unknown seed profile.");
  await migrate(pool);
  await withTransaction(pool, async (db) => {
    await db.query("SELECT pg_advisory_xact_lock(hashtext(current_schema()), 4105)");
    // Reserving the profile even with no domain contributions prevents mixing starting states.
    for (const { id, apply } of [{ id: "profile" }, demoAccountsSeed, demoCampaignSeed, ...components]) {
      const { rows: [existing] } = await db.query("SELECT profile FROM seed_profiles WHERE component = $1", [id]);
      if (existing && existing.profile !== profile) throw new Error("Use an empty database to change seed profile.");
      if (existing) continue;
      await apply?.({ db, config, profile });
      await db.query("INSERT INTO seed_profiles (component, profile) VALUES ($1, $2)", [id, profile]);
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2);
  try {
    if (args.length > 1 || (args.length === 1 && args[0] !== "--first-run")) {
      throw new Error("Use npm run seed or npm run seed -- --first-run.");
    }
    const profile = args.length ? "first-run" : "standard";
    await runDbCommand((pool, config) => seed(pool, config, { profile, components: domainSeedComponents }));
    console.log(`Seed complete (${profile}).`);
  } catch (error) {
    console.error(`Seed failed (${error.code ?? error.message}).`);
    process.exitCode = 1;
  }
}
