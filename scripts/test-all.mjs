import { spawnSync } from "node:child_process";

if (!process.env.TEST_DATABASE_URL?.trim()) {
  console.error("Set TEST_DATABASE_URL to a dedicated PostgreSQL 17 test database.");
  process.exit(1);
}

const npmCli = process.env.npm_execpath;
const commands = [
  { label: "npm --prefix client test", args: [npmCli, "--prefix", "client", "test"] },
  {
    label: "node --test mock/tests/server.test.mjs",
    args: ["--test", "mock/tests/server.test.mjs"],
  },
  { label: "npm --prefix server test", args: [npmCli, "--prefix", "server", "test"] },
];

for (const { label, args } of commands) {
  console.log(`\n$ ${label}`);
  const { status, error, signal } = spawnSync(process.execPath, args, { stdio: "inherit" });
  const code = status ?? 1;
  if (error) console.error(error.message);
  if (signal) console.error(`Terminated by ${signal}`);
  console.log(`${label}: exit ${code}`);
  if (code !== 0) process.exitCode = code;
}
