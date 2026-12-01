import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import { test } from "node:test";
import { seed } from "../db/seed.mjs";
import { demoData } from "../db/demo-data.mjs";
import { domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

async function applicationFixture({ pool, config }) {
  await seed(pool, config, { components: domainSeedComponents });
  return { routerFactories: domainRouterFactories };
}

async function uploadedFiles(root, directory = root) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const fullPath = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await uploadedFiles(root, fullPath));
    else files.push({
      path: relative(root, fullPath),
      sha256: createHash("sha256").update(await readFile(fullPath)).digest("hex"),
    });
  }
  return files.sort((a, b) => a.path.localeCompare(b.path));
}

async function snapshot({ pool, uploadDir }) {
  return {
    applications: (await pool.query("SELECT * FROM applications ORDER BY id")).rows,
    cvs: (await pool.query("SELECT * FROM application_cvs ORDER BY application_id")).rows,
    counters: (await pool.query("SELECT * FROM application_counters ORDER BY campaign_id")).rows,
    uploads: await uploadedFiles(uploadDir),
  };
}

async function ready(t, fixture) {
  const { request, pool, uploadDir } = fixture;
  const applicant = await login(request, demoEmails.studentA);
  const executive = await login(request, demoEmails.exec);
  assert.equal(applicant.status, 200, "Student A login must succeed before R3 traffic");
  assert.equal(applicant.data.user.role, "Applicant");
  assert.equal(executive.status, 200, "Executive login must succeed before R3 traffic");
  assert.equal(executive.data.user.role, "Executive");
  assert.equal(typeof applicant.data.token, "string");
  assert.equal(typeof executive.data.token, "string");
  const campaign = await request("/campaign", { token: executive.data.token });
  assert.equal(campaign.status, 200);
  assert.equal(campaign.data.phase, "Open");
  assert.deepEqual((await pool.query("SELECT id FROM campaign_positions ORDER BY id")).rows
    .map(({ id }) => id), ["communications", "content", "events"]);

  const data = demoData();
  const bytes = await readFile(data.cv.source);
  const initial = await snapshot(fixture);
  assert.equal(initial.applications.length, 3);
  assert.equal(initial.cvs.length, 3);
  assert.equal(initial.uploads.length, 3);
  assert.equal(initial.counters[0].next_number, 4);
  assert.deepEqual(initial.applications.map((row) => [row.id, row.applicant_id, row.position_id, row.screening_status]), [
    ["A01", applicant.data.user.id, "content", "Pending"],
    ["A02", applicant.data.user.id, "communications", "Pending"],
    ["A03", "U-STUDENT-B", "content", "Pending"],
  ]);
  for (const [index, application] of data.applications.entries()) {
    const row = initial.applications[index];
    assert.equal(row.internal_note, application.internalNote);
    assert.equal(row.motivation, application.motivation);
    const cv = initial.cvs[index];
    assert.equal(cv.application_id, application.id);
    assert.equal(cv.size, bytes.length);
    assert.equal(cv.storage_key, `seed/sab-2026/${application.id}.pdf`);
    assert.deepEqual(await readFile(join(uploadDir, cv.storage_key)), bytes);
  }
  await seed(pool, fixture.config, { components: domainSeedComponents });
  assert.deepEqual(await snapshot(fixture), initial, "Reseeding the same profile is idempotent");
  t.diagnostic("Readiness reached: logins 200, Open phase 200, A01/A02/A03 ownership, notes, CV bytes and next A04 verified.");
  return { token: applicant.data.token, executive: executive.data.token, bytes };
}

async function closeCampaign(t, request, executive) {
  const closed = await request("/demo/advance", { method: "POST", token: executive });
  assert.equal(closed.status, 200);
  assert.equal(closed.data.phase, "Closed");
  const current = await request("/campaign", { token: executive });
  assert.equal(current.status, 200);
  assert.equal(current.data.phase, "Closed");
  t.diagnostic("Closed readiness reached through the real Executive demo-clock HTTP request.");
}

function eventsRequest(bytes) {
  return {
    positionId: "events",
    student: { name: "Nguyen Minh Student A", studentId: "DEMO-001", email: demoEmails.studentA },
    motivation: "I would like to help organize campus events.",
    availabilityIds: ["morning"],
    cv: { name: "demo-cv.pdf", mediaType: "application/pdf", base64: bytes.toString("base64") },
  };
}

test("R3 duplicate Content is 409 with A01 and no writes in Open and Closed", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request } = fixture;
    const { token, executive } = await ready(t, fixture);
    for (const phase of ["Open", "Closed"]) {
      if (phase === "Closed") await closeCampaign(t, request, executive);
      await t.test(phase, async (attempt) => {
        const before = await snapshot(fixture);
        const response = await request("/applications", { method: "POST", token, body: { positionId: "content" } });
        attempt.diagnostic(`Target POST /applications (${phase} duplicate): HTTP ${response.status}, code ${response.data.error?.code}.`);
        assert.deepEqual(await snapshot(fixture), before, "Duplicate must preserve rows, metadata, counters and files");
        assert.equal(response.status, 409);
        assert.equal(response.data.error.code, "APPLICATION_ALREADY_EXISTS");
        assert.equal(response.data.error.existingApplicationId, "A01");
        assert.deepEqual(response.data.error.fields, {});
      });
    }
  });
});

test("R3 Open Events creates A04 and exactly one stored CV", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request, pool, uploadDir } = fixture;
    const { token, bytes } = await ready(t, fixture);
    const before = await snapshot(fixture);
    const response = await request("/applications", { method: "POST", token, body: eventsRequest(bytes) });
    t.diagnostic(`Target POST /applications (Open Events): HTTP ${response.status}, code ${response.data.error?.code}.`);
    assert.equal(response.status, 201);
    assert.equal(response.data.existing, false);
    assert.equal(response.data.application.id, "A04");
    assert.equal(response.data.application.positionId, "events");
    assert.equal(response.data.application.screeningStatus, "Pending");
    const after = await snapshot(fixture);
    assert.equal(after.applications.length, before.applications.length + 1);
    assert.equal(after.cvs.length, before.cvs.length + 1);
    assert.equal(after.uploads.length, before.uploads.length + 1);
    assert.deepEqual(after.applications.filter(({ id }) => id !== "A04"), before.applications);
    assert.deepEqual(after.cvs.filter(({ application_id }) => application_id !== "A04"), before.cvs);
    const { rows: [created] } = await pool.query("SELECT * FROM applications WHERE id = $1", ["A04"]);
    assert.equal(created.applicant_id, "U-STUDENT-A");
    assert.equal(created.campaign_id, "sab-2026");
    assert.equal(created.student_name, eventsRequest(bytes).student.name);
    assert.equal(created.motivation, eventsRequest(bytes).motivation);
    assert.deepEqual(created.availability_ids, ["morning"]);
    const { rows: [cv] } = await pool.query("SELECT * FROM application_cvs WHERE application_id = $1", ["A04"]);
    const cvPath = resolve(uploadDir, cv.storage_key);
    assert.ok(relative(uploadDir, cvPath) && !relative(uploadDir, cvPath).startsWith(".."));
    assert.equal(cv.size, bytes.length);
    assert.equal(cv.media_type, "application/pdf");
    assert.deepEqual(await readFile(cvPath), bytes);
    const mine = await request("/applications/mine", { token });
    assert.equal(mine.status, 200);
    assert.deepEqual(mine.data.applications.map(({ id }) => id), ["A01", "A02", "A04"]);
  });
});

test("R3 Closed Events is 409 APPLICATIONS_NOT_OPEN and writes nothing", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request } = fixture;
    const { token, executive, bytes } = await ready(t, fixture);
    await closeCampaign(t, request, executive);
    const before = await snapshot(fixture);
    const response = await request("/applications", { method: "POST", token, body: eventsRequest(bytes) });
    t.diagnostic(`Target POST /applications (Closed Events): HTTP ${response.status}, code ${response.data.error?.code}.`);
    assert.deepEqual(await snapshot(fixture), before, "Closed submission must preserve rows, metadata, counters and files");
    assert.equal(response.status, 409);
    assert.equal(response.data.error.code, "APPLICATIONS_NOT_OPEN");
    assert.deepEqual(response.data.error.fields, {});
    const mine = await request("/applications/mine", { token });
    assert.equal(mine.status, 200);
    assert.deepEqual(mine.data.applications.map(({ id }) => id), ["A01", "A02"]);
  });
});
