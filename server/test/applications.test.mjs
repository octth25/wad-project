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
    if (entry.isDirectory()) files.push(...(await uploadedFiles(root, fullPath)));
    else
      files.push({
        path: relative(root, fullPath),
        sha256: createHash("sha256")
          .update(await readFile(fullPath))
          .digest("hex"),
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
  assert.deepEqual(
    (await pool.query("SELECT id FROM campaign_positions ORDER BY id")).rows.map(({ id }) => id),
    ["communications", "content", "events"],
  );

  const data = demoData();
  const bytes = await readFile(data.cv.source);
  const initial = await snapshot(fixture);
  assert.equal(initial.applications.length, 3);
  assert.equal(initial.cvs.length, 3);
  assert.equal(initial.uploads.length, 3);
  assert.equal(initial.counters[0].next_number, 4);
  assert.deepEqual(
    initial.applications.map((row) => [
      row.id,
      row.applicant_id,
      row.position_id,
      row.screening_status,
    ]),
    [
      ["A01", applicant.data.user.id, "content", "Pending"],
      ["A02", applicant.data.user.id, "communications", "Pending"],
      ["A03", "U-STUDENT-B", "content", "Pending"],
    ],
  );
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
  t.diagnostic(
    "Readiness reached: logins 200, Open phase 200, A01/A02/A03 ownership, notes, CV bytes and next A04 verified.",
  );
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
        const response = await request("/applications", {
          method: "POST",
          token,
          body: { positionId: "content" },
        });
        attempt.diagnostic(
          `Target POST /applications (${phase} duplicate): HTTP ${response.status}, code ${response.data.error?.code}.`,
        );
        assert.deepEqual(
          await snapshot(fixture),
          before,
          "Duplicate must preserve rows, metadata, counters and files",
        );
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
    const response = await request("/applications", {
      method: "POST",
      token,
      body: eventsRequest(bytes),
    });
    t.diagnostic(
      `Target POST /applications (Open Events): HTTP ${response.status}, code ${response.data.error?.code}.`,
    );
    assert.equal(response.status, 201);
    assert.equal(response.data.existing, false);
    assert.equal(response.data.application.id, "A04");
    assert.equal(response.data.application.positionId, "events");
    assert.equal(response.data.application.screeningStatus, "Pending");
    const after = await snapshot(fixture);
    assert.equal(after.applications.length, before.applications.length + 1);
    assert.equal(after.cvs.length, before.cvs.length + 1);
    assert.equal(after.uploads.length, before.uploads.length + 1);
    assert.deepEqual(
      after.applications.filter(({ id }) => id !== "A04"),
      before.applications,
    );
    assert.deepEqual(
      after.cvs.filter(({ application_id }) => application_id !== "A04"),
      before.cvs,
    );
    const {
      rows: [created],
    } = await pool.query("SELECT * FROM applications WHERE id = $1", ["A04"]);
    assert.equal(created.applicant_id, "U-STUDENT-A");
    assert.equal(created.campaign_id, "sab-2026");
    assert.equal(created.student_name, eventsRequest(bytes).student.name);
    assert.equal(created.motivation, eventsRequest(bytes).motivation);
    assert.deepEqual(created.availability_ids, ["morning"]);
    const {
      rows: [cv],
    } = await pool.query("SELECT * FROM application_cvs WHERE application_id = $1", ["A04"]);
    const cvPath = resolve(uploadDir, cv.storage_key);
    assert.ok(relative(uploadDir, cvPath) && !relative(uploadDir, cvPath).startsWith(".."));
    assert.equal(cv.size, bytes.length);
    assert.equal(cv.media_type, "application/pdf");
    assert.deepEqual(await readFile(cvPath), bytes);
    const mine = await request("/applications/mine", { token });
    assert.equal(mine.status, 200);
    assert.deepEqual(
      mine.data.applications.map(({ id }) => id),
      ["A01", "A02", "A04"],
    );
  });
});

test("R3 Closed Events is 409 APPLICATIONS_NOT_OPEN and writes nothing", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request } = fixture;
    const { token, executive, bytes } = await ready(t, fixture);
    await closeCampaign(t, request, executive);
    const before = await snapshot(fixture);
    const response = await request("/applications", {
      method: "POST",
      token,
      body: eventsRequest(bytes),
    });
    t.diagnostic(
      `Target POST /applications (Closed Events): HTTP ${response.status}, code ${response.data.error?.code}.`,
    );
    assert.deepEqual(
      await snapshot(fixture),
      before,
      "Closed submission must preserve rows, metadata, counters and files",
    );
    assert.equal(response.status, 409);
    assert.equal(response.data.error.code, "APPLICATIONS_NOT_OPEN");
    assert.deepEqual(response.data.error.fields, {});
    const mine = await request("/applications/mine", { token });
    assert.equal(mine.status, 200);
    assert.deepEqual(
      mine.data.applications.map(({ id }) => id),
      ["A01", "A02"],
    );
  });
});

function paddedDemoPdf(source, targetSize) {
  const xrefOffset = source.indexOf(Buffer.from("\nxref\n")) + 1;
  assert.ok(xrefOffset > 0, "The demo PDF must have a classic xref table");
  const trailer = source.subarray(xrefOffset).toString("latin1");
  const originalOffset = /startxref\n(\d+)\n%%EOF/.exec(trailer);
  assert.ok(originalOffset);
  assert.equal(Number(originalOffset[1]), xrefOffset);
  // Whitespace before xref preserves every object and stream offset.
  const digitGrowth = String(targetSize).length - originalOffset[1].length;
  const padding = targetSize - source.length - digitGrowth;
  assert.ok(padding > 0);
  const newOffset = xrefOffset + padding;
  const updatedTrailer = trailer.replace(/startxref\n\d+\n%%EOF/, `startxref\n${newOffset}\n%%EOF`);
  const pdf = Buffer.concat([
    source.subarray(0, xrefOffset),
    Buffer.alloc(padding, 0x20),
    Buffer.from(updatedTrailer, "latin1"),
  ]);
  assert.equal(pdf.length, targetSize);
  assert.equal(pdf.subarray(newOffset, newOffset + 4).toString("ascii"), "xref");
  assert.ok(pdf.subarray(-32).includes("%%EOF"));
  return pdf;
}

async function assertR2Refused(t, invalidBody, expectedField) {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { token, bytes } = await ready(t, fixture);
    const before = await snapshot(fixture);
    const response = await fixture.request("/applications", {
      method: "POST",
      token,
      body: invalidBody(eventsRequest(bytes), bytes),
    });
    t.diagnostic(
      `R2 target HTTP ${response.status}, code ${response.data.error?.code}, field ${expectedField}.`,
    );
    assert.equal(response.status, 400);
    assert.equal(response.data.error.code, "VALIDATION_ERROR");
    assert.deepEqual(Object.keys(response.data.error.fields), [expectedField]);
    assert.equal(typeof response.data.error.fields[expectedField], "string");
    assert.ok(response.data.error.fields[expectedField].trim());
    assert.deepEqual(
      await snapshot(fixture),
      before,
      "Refusal must preserve applications, CV metadata, counters and upload paths/hashes",
    );
  });
}

test("R2 exactly 5242880 PDF bytes and 300 words creates A04 with one CV", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { token, bytes } = await ready(t, fixture);
    const before = await snapshot(fixture);
    const pdf = paddedDemoPdf(bytes, 5_242_880);
    const body = eventsRequest(pdf);
    body.motivation = Array(300).fill("contribute").join(" ");
    const response = await fixture.request("/applications", { method: "POST", token, body });
    t.diagnostic(`R2 boundary target HTTP ${response.status}, code ${response.data.error?.code}.`);
    assert.equal(response.status, 201);
    assert.equal(response.data.existing, false);
    assert.equal(response.data.application.id, "A04");
    assert.equal(response.data.application.positionId, "events");
    assert.equal(response.data.application.screeningStatus, "Pending");
    assert.equal(response.data.application.motivation, body.motivation);
    assert.deepEqual(response.data.application.cv, {
      name: body.cv.name,
      mediaType: "application/pdf",
      size: pdf.length,
    });
    const after = await snapshot(fixture);
    assert.equal(after.applications.length, before.applications.length + 1);
    assert.equal(after.cvs.length, before.cvs.length + 1);
    assert.equal(after.uploads.length, before.uploads.length + 1);
    assert.deepEqual(
      after.applications.filter(({ id }) => id !== "A04"),
      before.applications,
    );
    assert.deepEqual(
      after.cvs.filter(({ application_id }) => application_id !== "A04"),
      before.cvs,
    );
    for (const prior of before.uploads)
      assert.deepEqual(
        after.uploads.find(({ path }) => path === prior.path),
        prior,
      );
    assert.equal(before.counters[0].next_number, 4);
    assert.deepEqual(
      after.counters,
      before.counters.map((row) => ({ ...row, next_number: 5 })),
    );
    const created = after.applications.find(({ id }) => id === "A04");
    assert.equal(created.applicant_id, "U-STUDENT-A");
    assert.equal(created.campaign_id, "sab-2026");
    assert.equal(created.motivation, body.motivation);
    const cv = after.cvs.find(({ application_id }) => application_id === "A04");
    assert.equal(cv.name, body.cv.name);
    assert.equal(cv.media_type, "application/pdf");
    assert.equal(cv.size, pdf.length);
    const cvPath = resolve(fixture.uploadDir, cv.storage_key);
    assert.ok(
      relative(fixture.uploadDir, cvPath) && !relative(fixture.uploadDir, cvPath).startsWith(".."),
    );
    const stored = await readFile(cvPath);
    assert.deepEqual(stored, pdf);
    const hash = createHash("sha256").update(pdf).digest("hex");
    assert.equal(createHash("sha256").update(stored).digest("hex"), hash);
    assert.deepEqual(
      after.uploads.filter(({ path }) => !before.uploads.some((prior) => prior.path === path)),
      [{ path: relative(fixture.uploadDir, cvPath), sha256: hash }],
    );
  });
});

test("R2 5242881 decoded PDF bytes is refused without writes", async (t) => {
  await assertR2Refused(
    t,
    (body, bytes) => ({
      ...body,
      cv: { ...body.cv, base64: paddedDemoPdf(bytes, 5_242_881).toString("base64") },
    }),
    "cv.base64",
  );
});

test("R2 invalid PDF header is refused without writes", async (t) => {
  await assertR2Refused(
    t,
    (body, bytes) => {
      const invalid = Buffer.from(bytes);
      invalid[0] = 0x21;
      return { ...body, cv: { ...body.cv, base64: invalid.toString("base64") } };
    },
    "cv.base64",
  );
});

test("R2 301 motivation words is refused without writes", async (t) => {
  await assertR2Refused(
    t,
    (body) => ({ ...body, motivation: Array(301).fill("contribute").join(" ") }),
    "motivation",
  );
});

test("R2 unknown availability window is refused without writes", async (t) => {
  await assertR2Refused(
    t,
    (body) => ({ ...body, availabilityIds: ["unknown-window"] }),
    "availabilityIds",
  );
});

test("C7 application detail exposes Executive note, preserves owner privacy and enforces access by ID", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request, pool } = fixture;
    const { token, executive } = await ready(t, fixture);
    const studentB = await login(request, demoEmails.studentB);
    const interviewer = await login(request, demoEmails.interviewer);
    assert.equal(studentB.status, 200);
    assert.equal(studentB.data.user.role, "Applicant");
    assert.equal(interviewer.status, 200);
    assert.equal(interviewer.data.user.role, "Interviewer");
    assert.ok(studentB.data.token);
    assert.ok(interviewer.data.token);
    const {
      rows: [seededA01],
    } = await pool.query("SELECT * FROM applications WHERE id=$1", ["A01"]);
    assert.equal(seededA01.internal_note, "Executive only: review Student A's writing sample.");
    t.diagnostic(
      "C7 detail ready: production seed and real Executive/Student A/Student B/Interviewer logins verified before target traffic.",
    );
    const response = await request("/applications/A01", { token: executive });
    t.diagnostic(
      "C7 target GET /api/applications/A01: HTTP " +
        response.status +
        ", code " +
        response.data.error?.code +
        ".",
    );
    assert.equal(response.status, 200);
    const { application } = response.data;
    assert.equal(application.id, "A01");
    assert.equal(application.internalNote, "Executive only: review Student A's writing sample.");
    assert.equal(application.positionId, "content");
    assert.equal(application.screeningStatus, "Pending");
    assert.equal(application.interview, null);
    assert.equal(application.result, null);
    assert.deepEqual(application.student, {
      name: "Nguyen Minh Student A",
      studentId: "DEMO-001",
      email: demoEmails.studentA,
    });
    assert.equal(application.motivation, seededA01.motivation);
    assert.deepEqual(application.cv, {
      name: "demo-cv.pdf",
      mediaType: "application/pdf",
      size: 600,
    });
    const { internalNote, ...publicA01 } = application;
    const owner = await request("/applications/A01", { token });
    assert.equal(owner.status, 200);
    assert.deepEqual(owner.data, { application: publicA01 });
    assert.equal(Object.hasOwn(owner.data.application, "internalNote"), false);
    const second = await request("/applications/A02", { token });
    assert.equal(second.status, 200);
    assert.equal(second.data.application.id, "A02");
    assert.equal(second.data.application.positionId, "communications");
    assert.equal(Object.hasOwn(second.data.application, "internalNote"), false);
    const ownB = await request("/applications/A03", { token: studentB.data.token });
    assert.equal(ownB.status, 200);
    assert.equal(ownB.data.application.id, "A03");
    assert.equal(ownB.data.application.student.email, demoEmails.studentB);
    assert.equal(Object.hasOwn(ownB.data.application, "internalNote"), false);
    for (const [path, auth, status, code] of [
      ["/applications/A01", undefined, 401, "UNAUTHENTICATED"],
      ["/applications/A01", studentB.data.token, 403, "FORBIDDEN"],
      ["/applications/A03", token, 403, "FORBIDDEN"],
      ["/applications/A01", interviewer.data.token, 403, "FORBIDDEN"],
      ["/applications/A99", executive, 404, "APPLICATION_NOT_FOUND"],
    ]) {
      const refused = await request(path, { token: auth });
      assert.equal(refused.status, status, path);
      assert.equal(refused.data.error.code, code, path);
      assert.deepEqual(refused.data.error.fields, {});
    }
  });
});

const c5StandardWindows = [
  { id: "morning", startsAt: "09:00", endsAt: "11:00" },
  { id: "afternoon", startsAt: "13:00", endsAt: "15:00" },
];

async function c5EveningWindow(t, pool) {
  const inserted = await pool.query(
    "INSERT INTO interview_windows (id, starts_at, ends_at, sort_order) VALUES ($1,$2,$3,$4)",
    ["evening", "17:00", "18:00", 3],
  );
  assert.equal(inserted.rowCount, 1);
  assert.deepEqual(
    (await pool.query("SELECT * FROM interview_windows WHERE id=$1", ["evening"])).rows,
    [{ id: "evening", starts_at: "17:00", ends_at: "18:00", sort_order: 3 }],
  );
  t.diagnostic(
    "C5 fixture ready: unreferenced evening window inserted and read back after ready() reseeding.",
  );
}

async function c5Options(t, request, token) {
  const response = await request("/application-options", { token });
  t.diagnostic(
    "C5 target GET /api/application-options: HTTP " +
      response.status +
      ", code " +
      response.data.error?.code +
      ".",
  );
  return response;
}

test("C5 standard application options expose exact catalog, enforce Applicant role and remain readable Closed", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request } = fixture;
    const { token, executive } = await ready(t, fixture);
    const expected = { campaignId: "sab-2026", date: "2026-11-05", windows: c5StandardWindows };
    const response = await c5Options(t, request, token);
    assert.equal(response.status, 200);
    assert.deepEqual(response.data, expected);
    const anonymous = await c5Options(t, request);
    assert.equal(anonymous.status, 401);
    assert.equal(anonymous.data.error.code, "UNAUTHENTICATED");
    assert.deepEqual(anonymous.data.error.fields, {});
    const invalidToken = await c5Options(t, request, "invalid-token");
    assert.equal(invalidToken.status, 401);
    assert.equal(invalidToken.data.error.code, "UNAUTHENTICATED");
    assert.deepEqual(invalidToken.data.error.fields, {});
    const interviewer = await login(request, demoEmails.interviewer);
    assert.equal(interviewer.status, 200);
    assert.equal(interviewer.data.user.role, "Interviewer");
    assert.ok(interviewer.data.token);
    for (const auth of [executive, interviewer.data.token]) {
      const refused = await c5Options(t, request, auth);
      assert.equal(refused.status, 403);
      assert.equal(refused.data.error.code, "FORBIDDEN");
      assert.deepEqual(refused.data.error.fields, {});
    }
    await closeCampaign(t, request, executive);
    const closed = await c5Options(t, request, token);
    assert.equal(closed.status, 200);
    assert.deepEqual(closed.data, expected);
  });
});

test("C5 first-run application options return specific CAMPAIGN_NOT_PUBLISHED after successful login", async (t) => {
  await withHttpApp(
    t,
    async ({ pool, config }) => {
      await seed(pool, config, { profile: "first-run", components: domainSeedComponents });
      return { routerFactories: domainRouterFactories };
    },
    async ({ request, pool }) => {
      const applicant = await login(request, demoEmails.studentA);
      assert.equal(applicant.status, 200);
      assert.equal(applicant.data.user.role, "Applicant");
      assert.equal(typeof applicant.data.token, "string");
      assert.ok(applicant.data.token);
      const {
        rows: [campaign],
      } = await pool.query("SELECT published FROM campaign_state WHERE id=$1", ["sab-2026"]);
      assert.equal(campaign.published, null);
      assert.equal((await pool.query("SELECT * FROM applications")).rowCount, 0);
      t.diagnostic(
        "C5 first-run readiness passed: real Applicant login 200/token/role, unpublished campaign and no applications.",
      );
      const response = await c5Options(t, request, applicant.data.token);
      assert.equal(response.status, 404);
      assert.equal(response.data.error.code, "CAMPAIGN_NOT_PUBLISHED");
      assert.deepEqual(Object.keys(response.data), ["error"]);
      assert.deepEqual(Object.keys(response.data.error).sort(), ["code", "fields", "message"]);
      assert.equal(typeof response.data.error.message, "string");
      assert.ok(response.data.error.message.trim());
      assert.deepEqual(response.data.error.fields, {});
    },
  );
});

test("C5 application options read the persisted complete catalog and updated Interview Setup date", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request, pool } = fixture;
    const { token, executive } = await ready(t, fixture);
    await c5EveningWindow(t, pool);
    const initial = await request("/interview-setup", { token: executive });
    t.diagnostic(
      "C5 prerequisite GET /api/interview-setup: HTTP " +
        initial.status +
        ", code " +
        initial.data.error?.code +
        ".",
    );
    assert.equal(initial.status, 200);
    assert.equal(initial.data.setup.date, "2026-11-05");
    const revised = { ...initial.data.setup, date: "2026-11-08" };
    const updated = await request("/interview-setup", {
      method: "PUT",
      token: executive,
      body: revised,
    });
    t.diagnostic(
      "C5 prerequisite PUT /api/interview-setup: HTTP " +
        updated.status +
        ", code " +
        updated.data.error?.code +
        ".",
    );
    assert.equal(updated.status, 200);
    assert.deepEqual(updated.data.setup, revised);
    t.diagnostic(
      "C5 setup date change succeeded through the real Executive API before the options target.",
    );
    const response = await c5Options(t, request, token);
    assert.equal(response.status, 200);
    assert.deepEqual(response.data, {
      campaignId: "sab-2026",
      date: "2026-11-08",
      windows: [...c5StandardWindows, { id: "evening", startsAt: "17:00", endsAt: "18:00" }],
    });
  });
});

test("R2 C5 submission accepts a persisted evening catalog window independently of options GET", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { request, pool } = fixture;
    const { token, bytes } = await ready(t, fixture);
    await c5EveningWindow(t, pool);
    const body = { ...eventsRequest(bytes), availabilityIds: ["evening"] };
    const response = await request("/applications", { method: "POST", token, body });
    t.diagnostic(
      "R2 C5 target POST /api/applications: HTTP " +
        response.status +
        ", code " +
        response.data.error?.code +
        ", fields " +
        JSON.stringify(response.data.error?.fields) +
        ".",
    );
    assert.equal(response.status, 201);
    assert.equal(response.data.existing, false);
    assert.equal(response.data.application.id, "A04");
    assert.deepEqual(response.data.application.availabilityIds, ["evening"]);
    const stored = await pool.query(
      "SELECT applicant_id, position_id, availability_ids FROM applications WHERE id=$1",
      ["A04"],
    );
    assert.deepEqual(stored.rows, [
      { applicant_id: "U-STUDENT-A", position_id: "events", availability_ids: ["evening"] },
    ]);
  });
});

test("S5 public CV basenames remain independent of generated private storage", async (t) => {
  for (const [label, name] of [
    ["plain basename", "demo-cv.pdf"],
    ["portfolio folder label with slash", "portfolio/demo-cv.pdf"],
    ["portfolio folder label with backslash", "portfolio\\demo-cv.pdf"],
  ]) {
    await t.test(label, async (attempt) => {
      await withHttpApp(attempt, applicationFixture, async (fixture) => {
        const { request, pool, uploadDir, baseUrl } = fixture;
        const { token, bytes } = await ready(attempt, fixture);
        const before = await snapshot(fixture);
        const body = eventsRequest(bytes);
        body.cv.name = name;
        const response = await request("/applications", { method: "POST", token, body });
        attempt.diagnostic(
          "S5 POST /api/applications: HTTP " +
            response.status +
            ", code " +
            response.data.error?.code +
            ", field keys " +
            JSON.stringify(Object.keys(response.data.error?.fields ?? {})) +
            ".",
        );
        assert.equal(response.status, 201);
        assert.equal(response.data.existing, false);
        assert.equal(response.data.application.id, "A04");
        assert.equal(response.data.application.screeningStatus, "Pending");
        assert.equal(response.data.application.cv.name, "demo-cv.pdf");
        const {
          rows: [cv],
        } = await pool.query("SELECT * FROM application_cvs WHERE application_id=$1", ["A04"]);
        assert.ok(cv);
        assert.match(
          cv.storage_key,
          /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.pdf$/i,
        );
        assert.notEqual(cv.storage_key, name);
        assert.notEqual(cv.storage_key, cv.name);
        assert.equal(cv.name, "demo-cv.pdf");
        assert.equal(cv.media_type, "application/pdf");
        assert.equal(cv.size, bytes.length);
        assert.deepEqual(await readFile(join(uploadDir, cv.storage_key)), bytes);
        const after = await snapshot(fixture);
        assert.equal(after.applications.length, before.applications.length + 1);
        assert.equal(after.cvs.length, before.cvs.length + 1);
        assert.equal(after.uploads.length, before.uploads.length + 1);
        assert.deepEqual(
          after.applications.filter(({ id }) => id !== "A04"),
          before.applications,
        );
        assert.deepEqual(
          after.cvs.filter(({ application_id }) => application_id !== "A04"),
          before.cvs,
        );
        assert.deepEqual(
          after.uploads.filter(({ path }) => before.uploads.some((prior) => prior.path === path)),
          before.uploads,
        );
        assert.equal(before.counters[0].next_number, 4);
        assert.deepEqual(
          after.counters,
          before.counters.map((counter) => ({ ...counter, next_number: 5 })),
        );
        const created = after.applications.find(({ id }) => id === "A04");
        assert.equal(created.applicant_id, "U-STUDENT-A");
        assert.equal(created.position_id, "events");
        const extra = after.uploads.filter(
          ({ path }) => !before.uploads.some((prior) => prior.path === path),
        );
        assert.deepEqual(extra, [
          {
            path: cv.storage_key,
            sha256: createHash("sha256").update(bytes).digest("hex"),
          },
        ]);
        const downloaded = await fetch(baseUrl + "/api/applications/A04/cv", {
          headers: { Authorization: "Bearer " + token },
        });
        const pdf = Buffer.from(await downloaded.arrayBuffer());
        const error = downloaded.headers.get("content-type")?.includes("application/json")
          ? JSON.parse(pdf.toString("utf8")).error
          : undefined;
        attempt.diagnostic(
          "S5 GET /api/applications/A04/cv: HTTP " +
            downloaded.status +
            ", code " +
            error?.code +
            ", field keys " +
            JSON.stringify(Object.keys(error?.fields ?? {})) +
            ".",
        );
        assert.equal(downloaded.status, 200);
        assert.equal(downloaded.headers.get("content-type"), "application/pdf");
        const disposition = downloaded.headers.get("content-disposition");
        assert.match(disposition, /^attachment(?:;|$)/i);
        const filename = /(?:^|;)\s*filename=(?:"([^"]*)"|([^;\s]+))/i.exec(disposition);
        assert.ok(filename);
        assert.equal(filename[1] ?? filename[2], "demo-cv.pdf");
        assert.equal(disposition.includes(cv.storage_key), false);
        assert.equal(disposition.includes(uploadDir), false);
        assert.deepEqual(pdf, bytes);
      });
    });
  }
});

test("PA4 application position validation distinguishes malformed and unknown IDs", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { token } = await ready(t, fixture);
    const before = await snapshot(fixture);
    const submit = (body) => fixture.request("/applications", { method: "POST", token, body });
    const unknown = await submit({ positionId: "unlisted-position" });
    assert.equal(unknown.status, 404);
    assert.equal(unknown.data.error.code, "POSITION_NOT_FOUND");

    for (const [label, body] of [
      ["missing", {}],
      ["numeric", { positionId: 123 }],
      ["blank", { positionId: " " }],
    ]) {
      await t.test(label, async (attempt) => {
        const response = await submit(body);
        attempt.diagnostic(
          "POST /api/applications: HTTP " + response.status + " " + response.data.error?.code,
        );
        assert.deepEqual(await snapshot(fixture), before);
        assert.equal(response.status, 400);
        assert.equal(response.data.error.code, "VALIDATION_ERROR");
        assert.deepEqual(Object.keys(response.data.error.fields), ["positionId"]);
      });
    }
  });
});

test("S5 a genuine PDF with a different filename suffix is stored and downloaded as PDF", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { token, bytes } = await ready(t, fixture);
    const before = await snapshot(fixture);
    const body = eventsRequest(bytes);
    body.cv.name = "portfolio/resume.txt";
    const response = await fixture.request("/applications", { method: "POST", token, body });
    t.diagnostic(
      "POST /api/applications: HTTP " +
        response.status +
        " " +
        response.data.error?.code +
        " fields " +
        JSON.stringify(Object.keys(response.data.error?.fields ?? {})),
    );
    assert.equal(response.status, 201);
    assert.equal(response.data.application.id, "A04");
    assert.equal(response.data.application.cv.mediaType, "application/pdf");
    assert.match(response.data.application.cv.name, /^[^\\/]+\.pdf$/iu);
    const after = await snapshot(fixture);
    const cv = after.cvs.find(({ application_id }) => application_id === "A04");
    assert.equal(cv.name, response.data.application.cv.name);
    assert.match(
      cv.storage_key,
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.pdf$/i,
    );
    assert.deepEqual(
      after.uploads.filter(({ path }) => !before.uploads.some((file) => file.path === path)),
      [{ path: cv.storage_key, sha256: createHash("sha256").update(bytes).digest("hex") }],
    );
    const downloaded = await fetch(fixture.baseUrl + "/api/applications/A04/cv", {
      headers: { Authorization: "Bearer " + token },
    });
    assert.equal(downloaded.status, 200);
    assert.equal(downloaded.headers.get("content-type"), "application/pdf");
    assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()), bytes);
  });
});

test("S5 accepts genuine PDF bytes with a generic declared media type", async (t) => {
  await withHttpApp(t, applicationFixture, async (fixture) => {
    const { token, bytes } = await ready(t, fixture);
    const body = eventsRequest(bytes);
    body.cv.mediaType = "application/octet-stream";

    const response = await fixture.request("/applications", { method: "POST", token, body });
    t.diagnostic(
      "POST /api/applications: HTTP " +
        response.status +
        " " +
        (response.data.error?.code ?? "") +
        " fields " +
        JSON.stringify(Object.keys(response.data.error?.fields ?? {})),
    );
    assert.equal(response.status, 201);
    assert.equal(response.data.application.id, "A04");
    assert.equal(response.data.application.cv.mediaType, "application/pdf");

    const {
      rows: [stored],
    } = await fixture.pool.query(
      "SELECT media_type, size FROM application_cvs WHERE application_id = $1",
      ["A04"],
    );
    assert.deepEqual(stored, { media_type: "application/pdf", size: bytes.length });

    const downloaded = await fetch(fixture.baseUrl + "/api/applications/A04/cv", {
      headers: { Authorization: "Bearer " + token },
    });
    assert.equal(downloaded.status, 200);
    assert.equal(downloaded.headers.get("content-type"), "application/pdf");
    assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()), bytes);
  });
});
