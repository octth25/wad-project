import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { demoData } from "../db/demo-data.mjs";
import { seed } from "../db/seed.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { startHttpApp, withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

const cli = fileURLToPath(new URL("../db/seed.mjs", import.meta.url));

async function fixture({ pool, config }) {
  await seed(pool, config, { components: domainSeedComponents });
  return { campaignHooks, routerFactories: domainRouterFactories };
}

async function runSeed({ pool, config, uploadDir }, ...args) {
  const {
    rows: [{ schema }],
  } = await pool.query("SELECT current_schema() AS schema");
  const url = new URL(config.databaseUrl);
  url.searchParams.set("options", `-c search_path=${schema}`);
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: uploadDir,
    encoding: "utf8",
    timeout: 15000,
    env: {
      ...process.env,
      DATABASE_URL: url.href,
      UPLOAD_DIR: uploadDir,
      JWT_SECRET: config.jwtSecret,
      APP_TODAY: config.appToday,
      DEMO_ADVANCE_ENABLED: "true",
    },
  });
}

async function accepted(request, path, options = {}, status = 200) {
  const response = await request(path, options);
  assert.equal(
    response.status,
    status,
    `${options.method ?? "GET"} ${path}: ${response.data.error?.code ?? "OK"}`,
  );
  return response.data;
}

test("PA4 CLI seed restores the marking state after a separate restart preserved real writes", async (t) => {
  await withHttpApp(t, fixture, async (kit) => {
    const { pool, config, uploadDir, request } = kit;
    const exec = (await login(request)).data.token;
    const applicant = (await login(request, demoEmails.studentA)).data.token;
    const interviewer = (await login(request, demoEmails.interviewer)).data.token;
    const demo = demoData();
    const pdf = await readFile(demo.cv.source);
    const body = {
      positionId: "events",
      student: { name: "Student A", studentId: "DEMO-001", email: demoEmails.studentA },
      motivation: "I want to help at events.",
      availabilityIds: ["morning"],
      cv: { name: "demo-cv.pdf", mediaType: "application/pdf", base64: pdf.toString("base64") },
    };
    const created = await accepted(
      request,
      "/applications",
      { method: "POST", token: applicant, body },
      201,
    );
    assert.equal(created.application.id, "A04");
    const newUpload = (
      await pool.query("SELECT storage_key FROM application_cvs WHERE application_id = 'A04'")
    ).rows[0].storage_key;
    await writeFile(join(uploadDir, "local-control.txt"), "unrelated file");
    await pool.query(
      "CREATE TABLE local_seed_control (id integer); INSERT INTO local_seed_control VALUES (7)",
    );
    const draft = { ...demo.campaign, title: "Private reset regression" };
    await accepted(request, "/campaign/draft", { method: "PUT", token: exec, body: draft });
    for (const id of ["A01", "A02", "A03", "A04"]) {
      await accepted(request, `/screening/${id}`, {
        method: "PATCH",
        token: exec,
        body: { decision: id === "A01" ? "Shortlisted" : "Rejected", internalNote: "Changed note" },
      });
    }
    await accepted(request, "/schedule/generate", {
      method: "POST",
      token: exec,
      body: { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 },
    });
    await accepted(request, "/schedule/save", { method: "POST", token: exec });
    await accepted(request, "/demo/advance", { method: "POST", token: exec });
    await accepted(request, "/schedule/confirm", { method: "POST", token: exec });
    await accepted(request, "/demo/advance", { method: "POST", token: exec });
    await accepted(
      request,
      "/interviews/A01/assessment",
      { method: "POST", token: interviewer, body: { score: 4, feedback: "Shows initiative." } },
      201,
    );

    const restarted = await startHttpApp(t, {
      pool,
      config,
      campaignHooks,
      routerFactories: domainRouterFactories,
    });
    const before = await accepted(restarted.request, "/campaign", { token: exec });
    assert.equal(before.phase, "PostInterview");
    assert.equal(before.locked, true);
    assert.equal(before.draft.title, draft.title);
    assert.equal(
      (await accepted(restarted.request, "/applications/A04", { token: applicant })).application.id,
      "A04",
    );
    assert.deepEqual(await readFile(join(uploadDir, newUpload)), pdf);
    assert.equal((await pool.query("SELECT score FROM interview_assessments")).rows[0].score, 4);

    const first = await runSeed(kit);
    assert.equal(first.status, 0, first.stderr);
    const reset = await accepted(restarted.request, "/campaign", { token: exec });
    assert.equal(reset.phase, "Open", "an explicit seed must reset the demo clock");
    assert.equal(reset.now, "2026-10-16T10:00:00+07:00");
    assert.equal(reset.locked, false);
    assert.equal(reset.draft, null);
    assert.equal(reset.published.title, demo.campaign.title);
    const { rows: applications } = await pool.query(
      "SELECT id, applicant_id, position_id, screening_status, internal_note FROM applications ORDER BY id",
    );
    assert.deepEqual(
      applications.map(Object.values),
      demo.applications.map((row) => [
        row.id,
        row.applicantId,
        row.positionId,
        "Pending",
        row.internalNote,
      ]),
    );
    for (const table of [
      "interview_schedules",
      "schedule_assignments",
      "confirmed_interviews",
      "interview_assessments",
    ]) {
      assert.equal((await pool.query(`SELECT * FROM ${table}`)).rowCount, 0);
    }
    assert.equal((await pool.query("SELECT id FROM local_seed_control")).rows[0].id, 7);
    assert.equal(await readFile(join(uploadDir, "local-control.txt"), "utf8"), "unrelated file");
    await assert.rejects(readFile(join(uploadDir, newUpload)), { code: "ENOENT" });
    const second = await runSeed(kit);
    assert.equal(second.status, 0, second.stderr);
    assert.deepEqual(await accepted(request, "/campaign", { token: exec }), reset);
    const { rows: cvs } = await pool.query("SELECT storage_key FROM application_cvs");
    assert.equal(cvs.length, 3);
    for (const { storage_key: key } of cvs)
      assert.deepEqual(await readFile(join(uploadDir, key)), pdf);
    assert.equal(
      (await readdir(uploadDir, { recursive: true, withFileTypes: true })).filter((entry) =>
        entry.isFile(),
      ).length,
      4,
    );
    assert.equal(
      (await accepted(request, "/applications", { method: "POST", token: applicant, body }, 201))
        .application.id,
      "A04",
    );

    const firstRun = await runSeed(kit, "--first-run");
    assert.equal(firstRun.status, 0, firstRun.stderr);
    assert.equal((await request("/campaign/public")).data.error.code, "CAMPAIGN_NOT_PUBLISHED");
    assert.equal((await pool.query("SELECT * FROM applications")).rowCount, 0);
    assert.equal(
      (await pool.query("SELECT next_number FROM application_counters")).rows[0].next_number,
      1,
    );
    assert.equal(
      (await readdir(uploadDir, { recursive: true, withFileTypes: true })).filter((entry) =>
        entry.isFile(),
      ).length,
      1,
    );
  });
});

test("PA4 CLI seed rolls back the reset and new PDF writes if fixture insertion fails", async (t) => {
  await withHttpApp(t, fixture, async (kit) => {
    const { pool, uploadDir, request } = kit;
    const exec = (await login(request)).data.token;
    await accepted(request, "/demo/advance", { method: "POST", token: exec });
    const { rows: before } = await pool.query(
      "SELECT * FROM application_cvs ORDER BY application_id",
    );
    const oldPath = join(uploadDir, before[0].storage_key);
    await writeFile(oldPath, "%PDF-fixture preservation control");
    await pool.query(`CREATE FUNCTION fail_seed_cv() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN RAISE EXCEPTION 'seed rollback control'; END;
      $$;
      CREATE TRIGGER seed_cv_failure BEFORE INSERT ON application_cvs FOR EACH ROW EXECUTE FUNCTION fail_seed_cv()`);
    const failure = await runSeed(kit);
    assert.equal(failure.status, 1, "a fixture write failure must produce a nonzero exit");
    assert.match(failure.stderr, /P0001/);
    assert.deepEqual(
      (await pool.query("SELECT * FROM application_cvs ORDER BY application_id")).rows,
      before,
    );
    assert.equal(await readFile(oldPath, "utf8"), "%PDF-fixture preservation control");
    assert.equal((await accepted(request, "/campaign", { token: exec })).phase, "Closed");
    assert.equal(
      (await readdir(uploadDir, { recursive: true, withFileTypes: true })).filter((entry) =>
        entry.isFile(),
      ).length,
      3,
    );
  });
});
