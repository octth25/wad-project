import assert from "node:assert/strict";
import { test } from "node:test";
import { seed } from "../db/seed.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { startHttpApp, withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

const seededA01Note = "Executive only: review Student A's writing sample.";

async function assessmentFixture({ pool, config }) {
  await seed(pool, config, { components: domainSeedComponents });
  return { routerFactories: domainRouterFactories, campaignHooks };
}

async function tokenFor(request, email) {
  const response = await login(request, email);
  assert.equal(response.status, 200, `Login for ${email} must succeed`);
  return response.data.token;
}

async function confirmSeededSchedule(request, exec) {
  for (const [id, decision] of [
    ["A01", "Shortlisted"],
    ["A02", "Shortlisted"],
    ["A03", "Rejected"],
  ]) {
    const res = await request(`/screening/${id}`, {
      method: "PATCH",
      token: exec,
      body: { decision },
    });
    assert.equal(res.status, 200);
  }
  assert.equal(
    (
      await request("/schedule/generate", {
        method: "POST",
        token: exec,
        body: { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 },
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await request("/schedule/assignments/A02", {
        method: "PUT",
        token: exec,
        body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" },
      })
    ).status,
    200,
  );
  assert.equal((await request("/schedule/save", { method: "POST", token: exec })).status, 200);
  assert.equal((await request("/demo/advance", { method: "POST", token: exec })).status, 200);
  const confirmed = await request("/schedule/confirm", { method: "POST", token: exec });
  assert.equal(confirmed.status, 200);
  assert.equal(confirmed.data.schedule.status, "Confirmed");
}

function assertNoInternalNote(value, forbiddenText, path = "$") {
  if (typeof value === "string") {
    assert.ok(!value.includes(forbiddenText), `Forbidden internal note leaked at ${path}`);
    assert.ok(!value.includes("Executive only"), `Executive-only marker leaked at ${path}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoInternalNote(item, forbiddenText, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      assert.notEqual(key, "internalNote", `Unexpected internalNote key at ${path}.${key}`);
      assert.notEqual(key, "internal_note", `Unexpected internal_note key at ${path}.${key}`);
      assertNoInternalNote(nested, forbiddenText, `${path}.${key}`);
    }
  }
}

test("R8 assigned interviewer assesses a confirmed completed interview once and rejects wrong, early, or duplicate submissions", async (t) => {
  await withHttpApp(t, assessmentFixture, async ({ request, pool, config }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    const intContent = await tokenFor(request, demoEmails.interviewer);
    const intComms = await tokenFor(request, demoEmails.communicationsInterviewer);

    // Pre-confirmation: empty list and 404 on detail/assessment
    const beforeMine = await request("/interviews/mine", { token: intContent });
    t.diagnostic(
      `R8 pre-confirm GET /interviews/mine: HTTP ${beforeMine.status}, code ${beforeMine.data.error?.code}`,
    );
    assert.equal(beforeMine.status, 200);
    assert.deepEqual(beforeMine.data, { interviews: [] });

    const beforeDetail = await request("/interviews/A01", { token: intContent });
    assert.equal(beforeDetail.status, 404);
    assert.equal(beforeDetail.data.error.code, "INTERVIEW_NOT_FOUND");

    const beforePost = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intContent,
      body: { score: 5, feedback: "Too early." },
    });
    assert.equal(beforePost.status, 404);
    assert.equal(beforePost.data.error.code, "INTERVIEW_NOT_FOUND");

    // Confirm schedule (phase is Closed at 2026-10-31)
    await confirmSeededSchedule(request, exec);

    const mineContent = await request("/interviews/mine", { token: intContent });
    assert.equal(mineContent.status, 200);
    assert.deepEqual(mineContent.data.interviews, [
      {
        id: "A01",
        applicationId: "A01",
        positionId: "content",
        positionTitle: "Content",
        applicantName: "Nguyen Minh Student A",
        date: "2026-11-05",
        startsAt: "09:00",
        endsAt: "09:20",
        roomId: "R201",
        roomName: "Room 201",
        cv: { name: "demo-cv.pdf", mediaType: "application/pdf", size: 600 },
        assessment: null,
      },
    ]);

    // Wrong interviewer rejected with 403
    const wrongGet = await request("/interviews/A01", { token: intComms });
    assert.equal(wrongGet.status, 403);
    assert.equal(wrongGet.data.error.code, "FORBIDDEN");
    assert.deepEqual(wrongGet.data.error.fields, {});

    const wrongPost = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intComms,
      body: { score: 4, feedback: "Wrong interviewer." },
    });
    assert.equal(wrongPost.status, 403);
    assert.equal(wrongPost.data.error.code, "FORBIDDEN");

    // Confirmed but before interview finishes -> 409 INTERVIEW_NOT_FINISHED
    const earlyPost = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intContent,
      body: { score: 5, feedback: "Before interview." },
    });
    assert.equal(earlyPost.status, 409);
    assert.equal(earlyPost.data.error.code, "INTERVIEW_NOT_FINISHED");
    assert.deepEqual(earlyPost.data.error.fields, {});
    assert.equal((await pool.query("SELECT * FROM interview_assessments")).rowCount, 0);

    // Advance past interview date -> PostInterview (2026-11-06T00:00:00+07:00)
    const postInterview = await request("/demo/advance", { method: "POST", token: exec });
    assert.equal(postInterview.status, 200);
    assert.equal(postInterview.data.phase, "PostInterview");

    // Validation failures -> 400 VALIDATION_ERROR
    for (const [body, field] of [
      [{ score: 0, feedback: "Valid feedback." }, "score"],
      [{ score: 6, feedback: "Valid feedback." }, "score"],
      [{ score: "5", feedback: "Valid feedback." }, "score"],
      [{ score: 3.5, feedback: "Valid feedback." }, "score"],
      [{ score: 4, feedback: "   " }, "feedback"],
      [{ score: 4, feedback: "x".repeat(2001) }, "feedback"],
    ]) {
      const invalidRes = await request("/interviews/A01/assessment", {
        method: "POST",
        token: intContent,
        body,
      });
      assert.equal(invalidRes.status, 400);
      assert.equal(invalidRes.data.error.code, "VALIDATION_ERROR");
      assert.ok(invalidRes.data.error.fields[field]);
    }
    assert.equal((await pool.query("SELECT * FROM interview_assessments")).rowCount, 0);

    // Positive control: first valid submission succeeds 201
    const created = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intContent,
      body: { score: 5, feedback: "  Strong preparation.  " },
    });
    assert.equal(created.status, 201);
    assert.deepEqual(created.data.interview.assessment, {
      score: 5,
      feedback: "Strong preparation.",
      submittedAt: "2026-11-06T00:00:00+07:00",
    });

    const {
      rows: [a01Db],
    } = await pool.query(
      "SELECT application_id, interviewer_id, score, feedback, submitted_at FROM interview_assessments WHERE application_id = 'A01'",
    );
    assert.deepEqual(a01Db, {
      application_id: "A01",
      interviewer_id: "U-CONTENT",
      score: 5,
      feedback: "Strong preparation.",
      submitted_at: "2026-11-06T00:00:00+07:00",
    });

    // Second submission returns 409 ASSESSMENT_EXISTS without modifying original row
    const duplicate = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intContent,
      body: { score: 1, feedback: "Overwrite attempt." },
    });
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.data.error.code, "ASSESSMENT_EXISTS");
    assert.deepEqual(duplicate.data.error.fields, {});

    const {
      rows: [a01AfterDup],
    } = await pool.query(
      "SELECT application_id, interviewer_id, score, feedback, submitted_at FROM interview_assessments WHERE application_id = 'A01'",
    );
    assert.deepEqual(a01AfterDup, a01Db);

    // Concurrent duplicate submission on A02: exactly one 201 and one 409 ASSESSMENT_EXISTS
    const [first, second] = await Promise.all([
      request("/interviews/A02/assessment", {
        method: "POST",
        token: intComms,
        body: { score: 3, feedback: "Develop clearer outreach examples." },
      }),
      request("/interviews/A02/assessment", {
        method: "POST",
        token: intComms,
        body: { score: 2, feedback: "Second concurrent payload." },
      }),
    ]);
    assert.deepEqual(
      [first.status, second.status].sort((a, b) => a - b),
      [201, 409],
    );
    const winner = first.status === 201 ? first : second;
    const loser = first.status === 409 ? first : second;
    assert.equal(loser.data.error.code, "ASSESSMENT_EXISTS");

    const { rows: a02Rows } = await pool.query(
      "SELECT score, feedback, submitted_at FROM interview_assessments WHERE application_id = 'A02'",
    );
    assert.equal(a02Rows.length, 1);
    assert.deepEqual(a02Rows[0], {
      score: winner.data.interview.assessment.score,
      feedback: winner.data.interview.assessment.feedback,
      submitted_at: "2026-11-06T00:00:00+07:00",
    });

    // Restart persistence
    const restarted = await startHttpApp(t, {
      pool,
      config,
      routerFactories: domainRouterFactories,
      campaignHooks,
    });
    const afterRestart = await restarted.request("/interviews/A01", { token: intContent });
    assert.equal(afterRestart.status, 200);
    assert.deepEqual(afterRestart.data.interview.assessment, created.data.interview.assessment);
  });
});

test("S4 interviewer endpoints enforce assignment scope and never leak A01 internal note", async (t) => {
  await withHttpApp(t, assessmentFixture, async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    const intContent = await tokenFor(request, demoEmails.interviewer);
    const intComms = await tokenFor(request, demoEmails.communicationsInterviewer);

    // Pre-confirm control triggers unimplemented route cleanly during Gate B red run
    const preConfirm = await request("/interviews/mine", { token: intContent });
    t.diagnostic(`S4 pre-confirm GET /interviews/mine: HTTP ${preConfirm.status}`);
    assert.equal(preConfirm.status, 200);

    await confirmSeededSchedule(request, exec);

    // Non-vacuous check: A01 internal note truly exists in PostgreSQL
    const {
      rows: [a01Db],
    } = await pool.query("SELECT internal_note FROM applications WHERE id = 'A01'");
    assert.equal(a01Db.internal_note, seededA01Note);

    // Positive controls for both assigned interviewers
    const contentMine = await request("/interviews/mine", { token: intContent });
    assert.equal(contentMine.status, 200);
    assert.deepEqual(
      contentMine.data.interviews.map((row) => row.applicationId),
      ["A01"],
    );
    assertNoInternalNote(contentMine.data, seededA01Note);

    const contentDetail = await request("/interviews/A01", { token: intContent });
    assert.equal(contentDetail.status, 200);
    assert.equal(contentDetail.data.interview.applicationId, "A01");
    assertNoInternalNote(contentDetail.data, seededA01Note);

    const commsMine = await request("/interviews/mine", { token: intComms });
    assert.equal(commsMine.status, 200);
    assert.deepEqual(
      commsMine.data.interviews.map((row) => row.applicationId),
      ["A02"],
    );
    assertNoInternalNote(commsMine.data, seededA01Note);

    const commsDetail = await request("/interviews/A02", { token: intComms });
    assert.equal(commsDetail.status, 200);
    assert.equal(commsDetail.data.interview.applicationId, "A02");

    // Cross-interviewer access refused 403
    assert.equal((await request("/interviews/A02", { token: intContent })).status, 403);
    assert.equal((await request("/interviews/A01", { token: intComms })).status, 403);

    // Auth & non-Interviewer role guards
    const routes = [
      ["GET", "/interviews/mine", undefined],
      ["GET", "/interviews/A01", undefined],
      ["POST", "/interviews/A01/assessment", { score: 5, feedback: "Unauthorized." }],
    ];
    for (const [method, path, body] of routes) {
      const unauth = await request(path, { method, body });
      assert.equal(unauth.status, 401);
      assert.equal(unauth.data.error.code, "UNAUTHENTICATED");

      for (const email of [demoEmails.exec, demoEmails.studentA, demoEmails.studentB]) {
        const token = await tokenFor(request, email);
        const denied = await request(path, { method, token, body });
        assert.equal(denied.status, 403, `Expected 403 for ${email} on ${method} ${path}`);
        assert.equal(denied.data.error.code, "FORBIDDEN");
        assert.deepEqual(denied.data.error.fields, {});
      }
    }

    // Re-check note absence after assessment submission too
    assert.equal((await request("/demo/advance", { method: "POST", token: exec })).status, 200);
    const submitted = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intContent,
      body: { score: 5, feedback: "Strong preparation." },
    });
    assert.equal(submitted.status, 201);
    assertNoInternalNote(submitted.data, seededA01Note);

    const postMine = await request("/interviews/mine", { token: intContent });
    assert.equal(postMine.status, 200);
    assertNoInternalNote(postMine.data, seededA01Note);

    const postDetail = await request("/interviews/A01", { token: intContent });
    assert.equal(postDetail.status, 200);
    assertNoInternalNote(postDetail.data, seededA01Note);
  });
});

test("S1 assessment route rejects injection payloads and malformed paths safely", async (t) => {
  await withHttpApp(t, assessmentFixture, async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    const intContent = await tokenFor(request, demoEmails.interviewer);

    const preControl = await request("/interviews/mine", { token: intContent });
    t.diagnostic(`S1 pre-confirm GET /interviews/mine: HTTP ${preControl.status}`);
    assert.equal(preControl.status, 200);

    await confirmSeededSchedule(request, exec);
    assert.equal((await request("/demo/advance", { method: "POST", token: exec })).status, 200);

    const control = await request("/interviews/A01", { token: intContent });
    assert.equal(control.status, 200);

    const sqliGet = await request(`/interviews/${encodeURIComponent("A01' OR '1'='1")}`, {
      token: intContent,
    });
    assert.equal(sqliGet.status, 404);
    assert.equal(sqliGet.data.error.code, "INTERVIEW_NOT_FOUND");

    const sqliPost = await request(
      `/interviews/${encodeURIComponent("A01' OR '1'='1")}/assessment`,
      {
        method: "POST",
        token: intContent,
        body: { score: 5, feedback: "Probe." },
      },
    );
    assert.equal(sqliPost.status, 404);
    assert.equal(sqliPost.data.error.code, "INTERVIEW_NOT_FOUND");

    const badPath = await request("/interviews/%E0%A4%A", { token: intContent });
    assert.equal(badPath.status, 400);
    assert.equal(badPath.data.error.code, "INVALID_PATH");

    const badBody = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intContent,
      body: { score: { $gt: 0 }, feedback: ["array"] },
    });
    assert.equal(badBody.status, 400);
    assert.equal(badBody.data.error.code, "VALIDATION_ERROR");

    // SQL-like string in valid feedback must be parameterized and stored literally
    const literalFeedback = "Great answer'; DROP TABLE interview_assessments;--";
    const stored = await request("/interviews/A01/assessment", {
      method: "POST",
      token: intContent,
      body: { score: 4, feedback: literalFeedback },
    });
    assert.equal(stored.status, 201);
    assert.equal(stored.data.interview.assessment.feedback, literalFeedback);

    const {
      rows: [dbRow],
    } = await pool.query("SELECT feedback FROM interview_assessments WHERE application_id = 'A01'");
    assert.equal(dbRow.feedback, literalFeedback);
  });
});
