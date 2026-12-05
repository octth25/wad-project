import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { test } from "node:test";
import { seed } from "../db/seed.mjs";
import { demoData } from "../db/demo-data.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

async function uploadFixture({ pool, config }) {
  await seed(pool, config, { components: domainSeedComponents });
  return { routerFactories: domainRouterFactories, campaignHooks };
}

async function confirmUploadSchedule(request, token) {
  for (const [id, decision] of [
    ["A01", "Shortlisted"],
    ["A02", "Shortlisted"],
    ["A03", "Rejected"],
  ]) {
    const response = await request(`/screening/${id}`, {
      method: "PATCH",
      token,
      body: { decision },
    });
    assert.equal(response.status, 200, `Screen ${id}`);
  }
  assert.equal(
    (
      await request("/schedule/generate", {
        method: "POST",
        token,
        body: { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 },
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await request("/schedule/assignments/A02", {
        method: "PUT",
        token,
        body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" },
      })
    ).status,
    200,
  );
  assert.equal((await request("/schedule/save", { method: "POST", token })).status, 200);
  const closed = await request("/demo/advance", { method: "POST", token });
  assert.equal(closed.status, 200);
  assert.equal(closed.data.phase, "Closed");
  const confirmed = await request("/schedule/confirm", { method: "POST", token });
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.data.schedule.status, "Confirmed");
}

test("S4 CV downloads enforce ownership and confirmed interviewer assignment with exact fictional PDF bytes", async (t) => {
  await withHttpApp(t, uploadFixture, async ({ request, pool, uploadDir, baseUrl }) => {
    const sessions = {};
    for (const [key, email, role] of [
      ["exec", demoEmails.exec, "Executive"],
      ["owner", demoEmails.studentA, "Applicant"],
      ["otherStudent", demoEmails.studentB, "Applicant"],
      ["content", demoEmails.interviewer, "Interviewer"],
      ["comms", demoEmails.communicationsInterviewer, "Interviewer"],
    ]) {
      const response = await login(request, email);
      assert.equal(response.status, 200);
      assert.equal(response.data.user.role, role);
      assert.equal(typeof response.data.token, "string");
      assert.ok(response.data.token);
      sessions[key] = response.data;
    }
    const {
      rows: [a01],
    } = await pool.query(
      `SELECT a.applicant_id, c.name, c.media_type, c.size, c.storage_key
      FROM applications a JOIN application_cvs c ON c.application_id=a.id WHERE a.id=$1`,
      ["A01"],
    );
    assert.equal(a01.applicant_id, sessions.owner.user.id);
    assert.equal(a01.name, "demo-cv.pdf");
    assert.equal(a01.media_type, "application/pdf");
    const pdf = await readFile(demoData().cv.source);
    assert.equal(a01.size, pdf.length);
    assert.deepEqual(await readFile(join(uploadDir, a01.storage_key)), pdf);
    assert.equal(
      (await pool.query("SELECT applicant_id FROM applications WHERE id=$1", ["A03"])).rows[0]
        .applicant_id,
      sessions.otherStudent.user.id,
    );
    const before = await request("/interviews/mine", { token: sessions.content.token });
    assert.equal(before.status, 200);
    assert.deepEqual(before.data.interviews, []);
    t.diagnostic(
      "CV readiness passed: all five real role logins 200; A01 owner, public metadata and stored/source fictional PDF bytes verified; A03 exists; no confirmed Content interview.",
    );

    async function download(attempt, token, id = "A01") {
      const response = await fetch(`${baseUrl}/api/applications/${id}/cv`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const bytes = Buffer.from(await response.arrayBuffer());
      const data = response.headers.get("content-type")?.includes("application/json")
        ? JSON.parse(bytes.toString("utf8"))
        : undefined;
      attempt.diagnostic(
        `Target GET /api/applications/${id}/cv: HTTP ${response.status}, code ${data?.error?.code}.`,
      );
      return { response, bytes, data };
    }

    function assertPrivatePathsAbsent(headers) {
      for (const text of headers.values()) {
        assert.equal(text.includes(uploadDir), false);
        assert.equal(text.includes(a01.storage_key), false);
      }
    }

    async function allowed(attempt, token) {
      const { response, bytes } = await download(attempt, token);
      assert.equal(response.status, 200);
      assert.equal(response.headers.get("content-type"), "application/pdf");
      assert.match(
        response.headers.get("content-disposition"),
        /^attachment;\s*filename="demo-cv\.pdf"(?:;|$)/i,
      );
      assert.deepEqual(bytes, pdf);
      assertPrivatePathsAbsent(response.headers);
    }

    async function denied(attempt, token, status, code, id = "A01") {
      const { response, data } = await download(attempt, token, id);
      assert.equal(response.status, status);
      assert.equal(data.error.code, code);
      assert.deepEqual(data.error.fields, {});
      assert.deepEqual(Object.keys(data), ["error"]);
      assert.deepEqual(Object.keys(data.error).sort(), ["code", "fields", "message"]);
      assert.equal(typeof data.error.message, "string");
      assert.ok(data.error.message.trim());
      assert.equal(response.headers.get("content-disposition"), null);
      assertPrivatePathsAbsent(response.headers);
      assert.equal(JSON.stringify(data).includes(a01.storage_key), false);
      assert.equal(JSON.stringify(data).includes(JSON.stringify(uploadDir).slice(1, -1)), false);
    }

    await t.test("Executive downloads A01", (attempt) => allowed(attempt, sessions.exec.token));
    await t.test("owning Student A downloads A01", (attempt) =>
      allowed(attempt, sessions.owner.token),
    );
    await t.test("Content interviewer cannot download A01 before confirmation", (attempt) =>
      denied(attempt, sessions.content.token, 403, "FORBIDDEN"),
    );

    await confirmUploadSchedule(request, sessions.exec.token);
    const assigned = await request("/interviews/mine", { token: sessions.content.token });
    assert.equal(assigned.status, 200);
    assert.deepEqual(
      assigned.data.interviews.map(({ applicationId }) => applicationId),
      ["A01"],
    );
    const commsAssigned = await request("/interviews/mine", { token: sessions.comms.token });
    assert.equal(commsAssigned.status, 200);
    assert.deepEqual(
      commsAssigned.data.interviews.map(({ applicationId }) => applicationId),
      ["A02"],
    );
    t.diagnostic(
      "CV confirmed-assignment readiness passed through screening, generation, A02 assignment, save, advance, confirmation and /interviews/mine showing Content A01 and Communications A02.",
    );

    await t.test("assigned Content interviewer downloads A01 after confirmation", (attempt) =>
      allowed(attempt, sessions.content.token),
    );
    await t.test("missing token is unauthenticated", (attempt) =>
      denied(attempt, undefined, 401, "UNAUTHENTICATED"),
    );
    await t.test("Student B cannot download Student A's A01", (attempt) =>
      denied(attempt, sessions.otherStudent.token, 403, "FORBIDDEN"),
    );
    await t.test("Communications interviewer cannot download A01", (attempt) =>
      denied(attempt, sessions.comms.token, 403, "FORBIDDEN"),
    );
    await t.test("Content interviewer cannot download unassigned known A03", (attempt) =>
      denied(attempt, sessions.content.token, 403, "FORBIDDEN", "A03"),
    );
    await t.test(
      "Executive unknown application returns the domain missing-record error",
      (attempt) => denied(attempt, sessions.exec.token, 404, "APPLICATION_NOT_FOUND", "A99"),
    );
  });
});
