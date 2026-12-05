import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFile, mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { readConfig } from "../src/config.mjs";

const database = "postgresql://demo@127.0.0.1/clubflow_config_test";

test("grading config accepts a short supplied JWT secret and rejects a blank or missing one", () => {
  assert.equal(
    readConfig({ DATABASE_URL: database, JWT_SECRET: "grader-key" }).jwtSecret,
    "grader-key",
  );
  for (const secret of [undefined, "", " \t "]) {
    assert.throws(
      () => readConfig({ DATABASE_URL: database, JWT_SECRET: secret }),
      /JWT_SECRET is required/,
    );
  }
});

test("config reads server/.env from the project root and honors environment overrides", async (t) => {
  const root = await mkdtemp(join(tmpdir(), "clubflow-config-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const server = join(root, "server");
  const source = join(server, "src");
  await mkdir(source, { recursive: true });
  for (const filename of ["config.mjs", "validation.mjs"]) {
    await copyFile(new URL(`../src/${filename}`, import.meta.url), join(source, filename));
  }
  const envBody = `DATABASE_URL=${database}\nJWT_SECRET=${"x".repeat(32)}\n`;
  await writeFile(join(server, ".env"), `${envBody}APP_TODAY=2026-10-17\nPORT=35101\n`);
  await writeFile(join(root, ".env"), `${envBody}APP_TODAY=2026-10-18\nPORT=35102\n`);

  const env = { ...process.env, PORT: "35103" };
  for (const key of [
    "DATABASE_URL",
    "JWT_SECRET",
    "APP_TODAY",
    "DEMO_ADVANCE_ENABLED",
    "UPLOAD_DIR",
  ])
    delete env[key];
  const configUrl = pathToFileURL(join(source, "config.mjs")).href;
  const probe = `const { loadConfig } = await import(process.argv[1]);
    const { appToday, port } = loadConfig();
    console.log(JSON.stringify({ appToday, port }));`;
  const child = spawnSync(process.execPath, ["--input-type=module", "--eval", probe, configUrl], {
    cwd: root,
    env,
    encoding: "utf8",
    timeout: 5000,
  });
  assert.equal(child.status, 0, child.stderr);
  assert.deepEqual(JSON.parse(child.stdout), { appToday: "2026-10-17", port: 35103 });

  const isolatedCwd = join(root, "isolated");
  await mkdir(isolatedCwd);
  const isolated = spawnSync(
    process.execPath,
    ["--input-type=module", "--eval", probe, configUrl],
    {
      cwd: isolatedCwd,
      env: { ...env, DATABASE_URL: database },
      encoding: "utf8",
      timeout: 5000,
    },
  );
  assert.equal(isolated.status, 1, isolated.stderr);
  assert.match(isolated.stderr, /JWT_SECRET is required/);
});
