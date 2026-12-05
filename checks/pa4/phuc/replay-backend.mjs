import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { after, test } from "node:test";
import { demoData } from "../../../server/db/demo-data.mjs";
import { seed } from "../../../server/db/seed.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../../../server/src/domains.mjs";
import { withHttpApp } from "../../../server/test/helpers/app.mjs";
import { demoEmails, demoPassword } from "../../../server/test/helpers/fixtures.mjs";

const destination = process.env.PA4_EVIDENCE_DIR;
assert.ok(destination, "Set PA4_EVIDENCE_DIR for the HTTP capture.");
const demo = demoData();
const pdf = await readFile(demo.cv.source);
const accounts = { exec: demoEmails.exec, studentA: demoEmails.studentA, studentB: demoEmails.studentB,
  "int-content": demoEmails.interviewer, "int-comms": demoEmails.communicationsInterviewer };
const slot = { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 };
const originalNote = demo.applications[0].internalNote;
const evidence = {};

function submission({ name = demo.cv.name, bytes = pdf } = {}) {
  return {
    positionId: "events",
    student: { name: demo.applications[0].student.name, studentId: "DEMO-001", email: accounts.studentA },
    motivation: "I would like to help organize campus events.", availabilityIds: ["morning"],
    cv: { name, mediaType: "application/pdf", base64: bytes.toString("base64") },
  };
}

async function fixture({ pool, config }) {
  await seed(pool, config, { reset: true, components: domainSeedComponents });
  return { routerFactories: domainRouterFactories, campaignHooks };
}

function client(baseUrl, trace) {
  const tokens = new Map();

  async function send(method, path, { as, body, headers = {}, status = 200 } = {}) {
    const requestHeaders = { ...headers };
    if (body !== undefined) requestHeaders["Content-Type"] = "application/json";
    if (as) requestHeaders.Authorization = `Bearer ${tokens.get(as)}`;
    const response = await fetch(`${baseUrl}/api${path}`, {
      method, headers: requestHeaders, body: body === undefined ? undefined : JSON.stringify(body),
    });
    const contentType = response.headers.get("content-type");
    const data = contentType?.includes("application/json") ? await response.json() : Buffer.from(await response.arrayBuffer());
    const loggedHeaders = Object.fromEntries(["Content-Type", "Content-Disposition", "Content-Length", "Access-Control-Allow-Origin",
      "Access-Control-Allow-Credentials"].flatMap((name) => response.headers.has(name) ? [[name, response.headers.get(name)]] : []));
    const loggedData = Buffer.isBuffer(data)
      ? { bytes: data.length, sha256: createHash("sha256").update(data).digest("hex"), base64: data.toString("base64") }
      : data?.token ? { ...data, token: "…" } : data;
    trace.push({ request: { method, path: `/api${path}`,
      headers: { ...requestHeaders, ...(as ? { Authorization: `Bearer {{token:${as}}}` } : {}) }, body },
    response: { status: response.status, reason: response.statusText, headers: loggedHeaders, body: loggedData } });
    assert.equal(response.status, status, `${method} ${path} (${data.error?.code ?? "OK"})`);
    return { data, headers: response.headers };
  }

  async function call(method, path, options = {}) {
    if (options.as && !tokens.has(options.as)) {
      const session = await send("POST", "/auth/login", { body: { email: accounts[options.as], password: demoPassword } });
      assert.ok(session.data.token);
      tokens.set(options.as, session.data.token);
    }
    return send(method, path, options);
  }

  return call;
}

function rule(id, verify) {
  test(`${id} BACKEND example from an independent standard seed`, async (t) => {
    const http = [];
    await withHttpApp(t, fixture, async ({ baseUrl, pool, uploadDir }) => {
      await verify(client(baseUrl, http), { pool, uploadDir });
    });
    evidence[id] = http;
  });
}

async function appState({ pool, uploadDir }) {
  return {
    applications: (await pool.query("SELECT id FROM applications ORDER BY id")).rows,
    cvs: (await pool.query("SELECT application_id, storage_key FROM application_cvs ORDER BY application_id")).rows,
    counter: (await pool.query("SELECT next_number FROM application_counters")).rows,
    files: (await readdir(uploadDir, { recursive: true })).sort(),
  };
}

const exec = { as: "exec" };
const screen = (call, id, decision) => call("PATCH", `/screening/${id}`, { ...exec, body: { decision } });
const advance = (call) => call("POST", "/demo/advance", exec);
const generate = (call) => call("POST", "/schedule/generate", { ...exec, body: slot });
const moveComms = (call, startsAt) => call("PUT", "/schedule/assignments/A02", {
  ...exec, body: { interviewerId: "U-COMMS", roomId: "R202", startsAt },
});

async function confirm(call) {
  await screen(call, "A01", "Shortlisted");
  await screen(call, "A02", "Shortlisted");
  await screen(call, "A03", "Rejected");
  await generate(call);
  await moveComms(call, "09:20");
  await call("POST", "/schedule/save", exec);
  assert.equal((await advance(call)).data.phase, "Closed");
  assert.equal((await call("POST", "/schedule/confirm", exec)).data.schedule.status, "Confirmed");
}

rule("R1", async (call) => {
  const publicBefore = await call("GET", "/campaign/public");
  const body = { ...demo.campaign, title: "Private review draft", closesOn: "2026-11-05" };
  const saved = await call("PUT", "/campaign/draft", { ...exec, body });
  const refused = await call("POST", "/campaign/publish", { ...exec, status: 400 });
  assert.equal(refused.data.error.code, "VALIDATION_ERROR");
  assert.ok(refused.data.error.fields.closesOn);
  assert.deepEqual((await call("GET", "/campaign", exec)).data.draft, saved.data.draft);
  assert.deepEqual((await call("GET", "/campaign/public")).data, publicBefore.data);
  await call("PUT", "/campaign/draft", { ...exec, body: { ...body, closesOn: "2026-10-30" } });
  const published = await call("POST", "/campaign/publish", exec);
  assert.equal(published.data.campaign.title, body.title);
});

rule("R2", async (call, state) => {
  const before = await appState(state);
  const refusal = await call("POST", "/applications", { as: "studentA", status: 400,
    body: submission({ bytes: Buffer.from("Not a PDF") }) });
  assert.ok(refusal.data.error.fields["cv.base64"]);
  assert.deepEqual(await appState(state), before);
  assert.equal((await call("POST", "/applications", { as: "studentA", status: 201, body: submission() })).data.application.id, "A04");
});

rule("R3", async (call, state) => {
  const before = await appState(state);
  for (const phase of ["Open", "Closed"]) {
    if (phase === "Closed") assert.equal((await advance(call)).data.phase, "Closed");
    const duplicate = await call("POST", "/applications", { as: "studentA", status: 409, body: { positionId: "content" } });
    assert.equal(duplicate.data.error.code, "APPLICATION_ALREADY_EXISTS");
    assert.equal(duplicate.data.error.existingApplicationId, "A01");
    assert.deepEqual(duplicate.data.error.fields, {});
  }
  assert.deepEqual(await appState(state), before);
});

rule("R4", async (call) => {
  const before = await call("GET", "/applications/A02", exec);
  const screened = await call("PATCH", "/screening/A01", { ...exec, body: { decision: "Shortlisted", internalNote: "Review portfolio." } });
  assert.equal(screened.data.application.screeningStatus, "Shortlisted");
  assert.equal(screened.data.application.internalNote, "Review portfolio.");
  assert.deepEqual((await call("GET", "/applications/A02", exec)).data, before.data);
});

rule("R5", async (call) => {
  await screen(call, "A01", "Shortlisted");
  const { data: { schedule } } = await generate(call);
  assert.deepEqual(schedule.rows.map(({ applicationId, status, interviewerId, roomId, startsAt }) =>
    [applicationId, status, interviewerId, roomId, startsAt]), [["A01", "Proposed", "U-CONTENT", "R201", "09:00"]]);
});

rule("R6", async (call) => {
  await screen(call, "A01", "Shortlisted");
  await screen(call, "A02", "Shortlisted");
  await generate(call);
  const overlap = (await moveComms(call, "09:00")).data.schedule.rows;
  assert.deepEqual(overlap.map(({ status, conflictWith }) => [status, conflictWith]),
    [["Conflict", ["A02"]], ["Conflict", ["A01"]]]);
  assert.deepEqual((await moveComms(call, "09:20")).data.schedule.rows.map(({ status }) => status), ["Proposed", "Proposed"]);
});

rule("R7", async (call) => {
  await screen(call, "A01", "Shortlisted");
  await screen(call, "A02", "Rejected");
  await generate(call);
  await call("POST", "/schedule/save", exec);
  await advance(call);
  const blocked = await call("POST", "/schedule/confirm", { ...exec, status: 409 });
  assert.equal(blocked.data.error.code, "CONFIRMATION_BLOCKED");
  assert.deepEqual(blocked.data.error.applicationIds, ["A03"]);
  await screen(call, "A03", "Rejected");
  await generate(call);
  await call("POST", "/schedule/save", exec);
  assert.equal((await call("POST", "/schedule/confirm", exec)).data.schedule.status, "Confirmed");
  const locked = await call("PATCH", "/screening/A01", { ...exec, status: 409, body: { decision: "Rejected" } });
  assert.equal(locked.data.error.code, "SCHEDULE_LOCKED");
});

rule("R8", async (call) => {
  await confirm(call);
  const options = { as: "int-content", body: { score: 5, feedback: "Strong preparation." } };
  const early = await call("POST", "/interviews/A01/assessment", { ...options, status: 409 });
  assert.equal(early.data.error.code, "INTERVIEW_NOT_FINISHED");
  assert.equal((await advance(call)).data.phase, "PostInterview");
  const assessed = await call("POST", "/interviews/A01/assessment", { ...options, status: 201 });
  assert.equal(assessed.data.interview.assessment.score, 5);
  const repeated = await call("POST", "/interviews/A01/assessment", { ...options, status: 409 });
  assert.equal(repeated.data.error.code, "ASSESSMENT_EXISTS");
  await call("PUT", "/results/A01", { ...exec, body: { decision: "Pass" } });
  assert.deepEqual((await call("GET", "/notifications", { as: "studentA" })).data.notifications, []);
  const published = await call("POST", "/applications/A01/result/publish", exec);
  assert.equal(published.data.result.decision, "Pass");
  assert.ok(published.data.result.publishedAt);
  assert.deepEqual((await call("POST", "/applications/A01/result/publish", exec)).data, published.data);
  assert.deepEqual((await call("GET", "/notifications", { as: "studentA" })).data.notifications.map(({ id }) => id), ["N-A01"]);
  assert.deepEqual((await call("GET", "/notifications", { as: "studentB" })).data.notifications, []);
});

rule("S1", async (call, { pool }) => {
  const before = (await pool.query("SELECT id FROM users ORDER BY id")).rows;
  const denied = await call("POST", "/auth/login", { status: 401, body: { email: "probe'o@example.test", password: demoPassword } });
  assert.equal(denied.data.error.code, "INVALID_CREDENTIALS");
  assert.equal((await call("GET", "/auth/me", exec)).data.user.role, "Executive");
  assert.deepEqual((await pool.query("SELECT id FROM users ORDER BY id")).rows, before);
});

rule("S3", async (call) => {
  const headers = { Origin: "https://outside.example.test" };
  const session = await call("POST", "/auth/login", { headers, body: { email: accounts.exec, password: demoPassword } });
  assert.equal(session.data.user.role, "Executive");
  assert.equal(session.headers.get("access-control-allow-origin"), null);
  assert.equal(session.headers.get("access-control-allow-credentials"), null);
  const preflight = await call("OPTIONS", "/auth/me", { headers: { ...headers, "Access-Control-Request-Method": "GET",
    "Access-Control-Request-Headers": "authorization" } });
  assert.equal(preflight.headers.get("access-control-allow-origin"), null);
});

rule("S4", async (call) => {
  await confirm(call);
  const owner = await call("GET", "/applications/A01", { as: "studentA" });
  assert.equal(owner.data.application.interview.startsAt, "09:00");
  assert.equal(Object.hasOwn(owner.data.application, "internalNote"), false);
  const denied = await call("GET", "/applications/A01/cv", { as: "studentB", status: 403 });
  assert.equal(denied.data.error.code, "FORBIDDEN");
  const assigned = await call("GET", "/interviews/A01", { as: "int-content" });
  assert.equal(assigned.data.interview.applicationId, "A01");
  assert.equal(JSON.stringify(assigned.data).includes(originalNote), false);
  assert.deepEqual((await call("GET", "/applications/A01/cv", { as: "int-content" })).data, pdf);
});

rule("S5", async (call, state) => {
  const before = await appState(state);
  const name = "portfolio/resume.txt";
  const refused = await call("POST", "/applications", { as: "studentA", body: submission({ name, bytes: Buffer.from("Not a PDF") }), status: 400 });
  assert.ok(refused.data.error.fields["cv.base64"]);
  assert.deepEqual(await appState(state), before);
  const created = await call("POST", "/applications", { as: "studentA", body: submission({ name }), status: 201 });
  assert.equal(created.data.application.id, "A04");
  assert.equal(created.data.application.cv.name, "resume.txt.pdf");
  const { rows: [{ storage_key: key }] } = await state.pool.query("SELECT storage_key FROM application_cvs WHERE application_id = $1", ["A04"]);
  assert.match(key, /^[0-9a-f-]{36}\.pdf$/);
  assert.deepEqual(await readFile(join(state.uploadDir, key)), pdf);
  const downloaded = await call("GET", "/applications/A04/cv", { as: "studentA" });
  assert.equal(downloaded.headers.get("content-type"), "application/pdf");
  assert.equal(downloaded.headers.get("content-disposition"), 'attachment; filename="resume.txt.pdf"');
  assert.deepEqual(downloaded.data, pdf);
});

after(async () => {
  await mkdir(destination, { recursive: true });
  await writeFile(join(destination, "backend-http.json"), `${JSON.stringify(evidence, null, 2)}\n`);
});
