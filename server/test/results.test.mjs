import assert from "node:assert/strict";
import { test } from "node:test";
import { seed } from "../db/seed.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

const postInterviewTime = "2026-11-06T00:00:00+07:00";
const assessmentBodies = {
  A01: { score: 5, feedback: "Strong preparation." },
  A02: { score: 3, feedback: "Develop clearer outreach examples." },
};

function expectedResult(id, decision = null, publishedAt = null) {
  return {
    applicationId: id,
    positionTitle: id === "A01" ? "Content" : "Communications",
    applicantName: "Nguyen Minh Student A",
    decision,
    publishedAt,
    assessment: { ...assessmentBodies[id], submittedAt: postInterviewTime },
  };
}

function expectedNotification(id, result, publishedAt) {
  return {
    id: `N-${id}`,
    applicationId: id,
    positionTitle: id === "A01" ? "Content" : "Communications",
    result,
    publishedAt,
  };
}

async function resultFixture({ pool, config }) {
  await seed(pool, config, { components: domainSeedComponents });
  return { routerFactories: domainRouterFactories, campaignHooks };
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

async function withAssessed(t, callback) {
  await withHttpApp(t, resultFixture, async (fixture) => {
    const { request, pool } = fixture;
    const tokens = {};
    for (const [key, email, role] of [
      ["exec", demoEmails.exec, "Executive"],
      ["studentA", demoEmails.studentA, "Applicant"],
      ["studentB", demoEmails.studentB, "Applicant"],
      ["content", demoEmails.interviewer, "Interviewer"],
      ["comms", demoEmails.communicationsInterviewer, "Interviewer"],
    ]) {
      const session = await login(request, email);
      assert.equal(session.status, 200);
      assert.equal(session.data.user.role, role);
      assert.equal(typeof session.data.token, "string");
      assert.ok(session.data.token);
      tokens[key] = session.data.token;
    }
    assert.deepEqual(
      (await pool.query("SELECT id, applicant_id, position_id FROM applications ORDER BY id")).rows,
      [
        { id: "A01", applicant_id: "U-STUDENT-A", position_id: "content" },
        { id: "A02", applicant_id: "U-STUDENT-A", position_id: "communications" },
        { id: "A03", applicant_id: "U-STUDENT-B", position_id: "content" },
      ],
    );
    const exec = { token: tokens.exec };
    assert.equal((await accepted(request, "/campaign", exec)).phase, "Open");
    for (const [id, decision] of [
      ["A01", "Shortlisted"],
      ["A02", "Shortlisted"],
      ["A03", "Rejected"],
    ]) {
      const screened = await accepted(request, `/screening/${id}`, {
        ...exec,
        method: "PATCH",
        body: { decision },
      });
      assert.equal(screened.application.id, id);
      assert.equal(screened.application.screeningStatus, decision);
    }
    const generated = await accepted(request, "/schedule/generate", {
      ...exec,
      method: "POST",
      body: { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 },
    });
    assert.deepEqual(generated.schedule.rows.map(({ applicationId }) => applicationId).sort(), [
      "A01",
      "A02",
    ]);
    await accepted(request, "/schedule/assignments/A02", {
      ...exec,
      method: "PUT",
      body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" },
    });
    assert.equal(
      (await accepted(request, "/schedule/save", { ...exec, method: "POST" })).schedule.saved,
      true,
    );
    assert.equal(
      (await accepted(request, "/demo/advance", { ...exec, method: "POST" })).phase,
      "Closed",
    );
    assert.equal(
      (await accepted(request, "/schedule/confirm", { ...exec, method: "POST" })).schedule.status,
      "Confirmed",
    );
    for (const [key, id, startsAt, endsAt, roomId] of [
      ["content", "A01", "09:00", "09:20", "R201"],
      ["comms", "A02", "09:20", "09:40", "R202"],
    ]) {
      const mine = await accepted(request, "/interviews/mine", { token: tokens[key] });
      assert.equal(mine.interviews.length, 1);
      const interview = mine.interviews[0];
      assert.equal(interview.id, id);
      assert.equal(interview.applicationId, id);
      assert.equal(interview.date, "2026-11-05");
      assert.equal(interview.startsAt, startsAt);
      assert.equal(interview.endsAt, endsAt);
      assert.equal(interview.roomId, roomId);
      assert.equal(interview.assessment, null);
    }
    const progressed = await accepted(request, "/demo/advance", { ...exec, method: "POST" });
    assert.equal(progressed.phase, "PostInterview");
    assert.equal(progressed.now, postInterviewTime);
    for (const [id, key] of [
      ["A01", "content"],
      ["A02", "comms"],
    ]) {
      const assessed = await accepted(
        request,
        `/interviews/${id}/assessment`,
        {
          token: tokens[key],
          method: "POST",
          body: assessmentBodies[id],
        },
        201,
      );
      assert.equal(assessed.interview.applicationId, id);
      assert.deepEqual(assessed.interview.assessment, {
        ...assessmentBodies[id],
        submittedAt: postInterviewTime,
      });
    }
    t.diagnostic(
      "R8 C11 readiness passed: five real logins; seeded A01/A02/A03 only; screening, 20-minute schedule, save, Closed, confirm, assigned A01/A02 HTTP reads, PostInterview and both actual assessments 201. No C11 endpoint used in setup.",
    );
    await callback({ ...fixture, tokens });
  });
}

async function target(t, kit, path, options = {}, status = 200) {
  const response = await kit.request(path, options);
  t.diagnostic(
    `C11 target ${options.method ?? "GET"} /api${path}: HTTP ${response.status}, code ${response.data.error?.code}.`,
  );
  assert.equal(response.status, status);
  return response.data;
}

async function roleGuards(t, kit, path, options, forbiddenTokens) {
  const anonymous = await target(t, kit, path, { ...options, token: undefined }, 401);
  assert.equal(anonymous.error.code, "UNAUTHENTICATED");
  assert.deepEqual(anonymous.error.fields, {});
  for (const token of forbiddenTokens) {
    const denied = await target(t, kit, path, { ...options, token }, 403);
    assert.equal(denied.error.code, "FORBIDDEN");
    assert.deepEqual(denied.error.fields, {});
  }
}

async function recordPair(t, kit) {
  const a01 = await target(t, kit, "/results/A01", {
    token: kit.tokens.exec,
    method: "PUT",
    body: { decision: "Pass" },
  });
  assert.deepEqual(a01, { result: expectedResult("A01", "Pass") });
  const a02 = await target(t, kit, "/results/A02", {
    token: kit.tokens.exec,
    method: "PUT",
    body: { decision: "Fail" },
  });
  assert.deepEqual(a02, { result: expectedResult("A02", "Fail") });
  return a02.result;
}

async function ownerDetail(kit, id, result, token = kit.tokens.studentA) {
  const data = await accepted(kit.request, `/applications/${id}`, { token });
  assert.equal(data.application.id, id);
  assert.equal(data.application.result, result);
  for (const field of ["internalNote", "internal_note", "assessment", "decision", "publishedAt"]) {
    assert.equal(Object.hasOwn(data.application, field), false);
  }
  assert.equal(JSON.stringify(data).includes("Executive only"), false);
  return data.application;
}

async function ownerList(kit, expected) {
  const data = await accepted(kit.request, "/applications/mine", { token: kit.tokens.studentA });
  assert.deepEqual(
    data.applications.map(({ id, result }) => ({ id, result })),
    expected,
  );
  for (const application of data.applications) {
    assert.equal(Object.hasOwn(application, "internalNote"), false);
    assert.equal(Object.hasOwn(application, "assessment"), false);
  }
}

async function notifications(t, kit, token, expected) {
  const data = await target(t, kit, "/notifications", { token });
  assert.deepEqual(Object.keys(data), ["notifications"]);
  assert.deepEqual(
    [...data.notifications].sort((a, b) => a.id.localeCompare(b.id)),
    [...expected].sort((a, b) => a.id.localeCompare(b.id)),
  );
  return data.notifications;
}

test("R8 C11 GET results independently returns exact assessed rows before decisions", async (t) => {
  await withAssessed(t, async (kit) => {
    const data = await target(t, kit, "/results", { token: kit.tokens.exec });
    assert.deepEqual(data, { results: [expectedResult("A01"), expectedResult("A02")] });
    await roleGuards(t, kit, "/results", {}, [
      kit.tokens.studentA,
      kit.tokens.studentB,
      kit.tokens.content,
    ]);
  });
});

test("R8 C11 PUT result independently records an eligible unpublished Pass", async (t) => {
  await withAssessed(t, async (kit) => {
    const options = { method: "PUT", body: { decision: "Pass" } };
    const data = await target(t, kit, "/results/A01", { ...options, token: kit.tokens.exec });
    assert.deepEqual(data, { result: expectedResult("A01", "Pass") });
    await roleGuards(t, kit, "/results/A01", options, [kit.tokens.studentA, kit.tokens.content]);
  });
});

test("R8 C11 publish independently refuses eligible assessed application without a recorded decision", async (t) => {
  await withAssessed(t, async (kit) => {
    const data = await target(
      t,
      kit,
      "/applications/A01/result/publish",
      { token: kit.tokens.exec, method: "POST" },
      409,
    );
    assert.equal(data.error.code, "RESULT_NOT_RECORDED");
    assert.deepEqual(data.error.fields, {});
    await roleGuards(t, kit, "/applications/A01/result/publish", { method: "POST" }, [
      kit.tokens.studentA,
      kit.tokens.content,
    ]);
  });
});

test("R8 C11 GET notifications independently returns empty owner envelope", async (t) => {
  await withAssessed(t, async (kit) => {
    await notifications(t, kit, kit.tokens.studentA, []);
    await notifications(t, kit, kit.tokens.studentB, []);
    await roleGuards(t, kit, "/notifications", {}, [kit.tokens.exec, kit.tokens.content]);
  });
});

test("R8 C11 independent drafts and publication preserve A02 and isolate Student B", async (t) => {
  await withAssessed(t, async (kit) => {
    const draftA02 = await recordPair(t, kit);
    await ownerDetail(kit, "A01", null);
    await ownerDetail(kit, "A02", null);
    await ownerList(kit, [
      { id: "A01", result: null },
      { id: "A02", result: null },
    ]);
    await notifications(t, kit, kit.tokens.studentA, []);
    await notifications(t, kit, kit.tokens.studentB, []);
    const published = await target(t, kit, "/applications/A01/result/publish", {
      token: kit.tokens.exec,
      method: "POST",
    });
    assert.deepEqual(published, { result: expectedResult("A01", "Pass", postInterviewTime) });
    const firstNotice = expectedNotification("A01", "Pass", published.result.publishedAt);
    const listed = await target(t, kit, "/results", { token: kit.tokens.exec });
    assert.deepEqual(
      listed.results.find(({ applicationId }) => applicationId === "A02"),
      draftA02,
    );
    await ownerDetail(kit, "A01", "Pass");
    await ownerDetail(kit, "A02", null);
    await ownerList(kit, [
      { id: "A01", result: "Pass" },
      { id: "A02", result: null },
    ]);
    await notifications(t, kit, kit.tokens.studentA, [firstNotice]);
    for (const id of ["A01", "A02"]) {
      const denied = await accepted(
        kit.request,
        `/applications/${id}`,
        { token: kit.tokens.studentB },
        403,
      );
      assert.equal(denied.error.code, "FORBIDDEN");
      assert.deepEqual(denied.error.fields, {});
      assert.equal(Object.hasOwn(denied, "application"), false);
    }
    const rejected = await ownerDetail(kit, "A03", null, kit.tokens.studentB);
    assert.equal(rejected.screeningStatus, "Rejected");
    await notifications(t, kit, kit.tokens.studentB, []);
    const second = await target(t, kit, "/applications/A02/result/publish", {
      token: kit.tokens.exec,
      method: "POST",
    });
    assert.deepEqual(second, { result: expectedResult("A02", "Fail", postInterviewTime) });
    const immutable = await target(
      t,
      kit,
      "/results/A01",
      {
        token: kit.tokens.exec,
        method: "PUT",
        body: { decision: "Fail" },
      },
      409,
    );
    assert.equal(immutable.error.code, "RESULT_PUBLISHED");
    assert.deepEqual(immutable.error.fields, {});
    const final = await target(t, kit, "/results", { token: kit.tokens.exec });
    assert.deepEqual(final, { results: [published.result, second.result] });
    await ownerDetail(kit, "A01", "Pass");
    await ownerDetail(kit, "A02", "Fail");
    await ownerList(kit, [
      { id: "A01", result: "Pass" },
      { id: "A02", result: "Fail" },
    ]);
    await notifications(t, kit, kit.tokens.studentA, [
      firstNotice,
      expectedNotification("A02", "Fail", second.result.publishedAt),
    ]);
    await notifications(t, kit, kit.tokens.studentB, []);
  });
});

test("R8 C11 simultaneous first publication and serial retries keep one stable N-A01 notification", async (t) => {
  await withAssessed(t, async (kit) => {
    const draftA02 = await recordPair(t, kit);
    const publish = () =>
      target(t, kit, "/applications/A01/result/publish", {
        token: kit.tokens.exec,
        method: "POST",
      });
    const [first, concurrent] = await Promise.all([publish(), publish()]);
    assert.deepEqual(first, { result: expectedResult("A01", "Pass", postInterviewTime) });
    assert.deepEqual(concurrent, first);
    const expectedNotice = expectedNotification("A01", "Pass", first.result.publishedAt);
    const [firstNotification] = await notifications(t, kit, kit.tokens.studentA, [expectedNotice]);
    assert.equal(firstNotification.id, "N-A01");
    for (let retry = 0; retry < 2; retry++) {
      assert.deepEqual(await publish(), first);
      const response = await target(t, kit, "/notifications", { token: kit.tokens.studentA });
      assert.deepEqual(response.notifications, [firstNotification]);
    }
    const listed = await target(t, kit, "/results", { token: kit.tokens.exec });
    assert.deepEqual(
      listed.results.find(({ applicationId }) => applicationId === "A02"),
      draftA02,
    );
    await ownerDetail(kit, "A01", "Pass");
    await ownerDetail(kit, "A02", null);
    await notifications(t, kit, kit.tokens.studentB, []);
  });
});

for (const method of ["PUT", "POST"]) {
  test(`R8 C11 rejected A03 independently refuses ${method === "PUT" ? "final Fail" : "publication"} without projection changes`, async (t) => {
    await withAssessed(t, async (kit) => {
      const beforeExecutive = await accepted(kit.request, "/applications/A03", {
        token: kit.tokens.exec,
      });
      const beforeOwner = await ownerDetail(kit, "A03", null, kit.tokens.studentB);
      assert.equal(beforeExecutive.application.screeningStatus, "Rejected");
      assert.equal(beforeExecutive.application.result, null);
      assert.equal(beforeOwner.screeningStatus, "Rejected");
      const path = method === "PUT" ? "/results/A03" : "/applications/A03/result/publish";
      const data = await target(
        t,
        kit,
        path,
        {
          token: kit.tokens.exec,
          method,
          ...(method === "PUT" ? { body: { decision: "Fail" } } : {}),
        },
        409,
      );
      assert.deepEqual(data, {
        error: {
          code: "APPLICATION_NOT_SHORTLISTED",
          message: "Only shortlisted applications can receive a final result.",
          fields: {},
        },
      });
      assert.deepEqual(
        await accepted(kit.request, "/applications/A03", { token: kit.tokens.exec }),
        beforeExecutive,
      );
      assert.deepEqual(await ownerDetail(kit, "A03", null, kit.tokens.studentB), beforeOwner);
      const control = await target(t, kit, "/results/A01", {
        token: kit.tokens.exec,
        method: "PUT",
        body: { decision: "Pass" },
      });
      assert.deepEqual(control, { result: expectedResult("A01", "Pass") });
      const results = await target(t, kit, "/results", { token: kit.tokens.exec });
      assert.deepEqual(results, { results: [control.result, expectedResult("A02")] });
      await notifications(t, kit, kit.tokens.studentA, []);
      await notifications(t, kit, kit.tokens.studentB, []);
    });
  });
}

test("R8 C11 validates the decision field before eligibility for a known application", async (t) => {
  await withHttpApp(t, resultFixture, async ({ request }) => {
    const loginResponse = await login(request, demoEmails.exec);
    assert.equal(loginResponse.status, 200);
    assert.equal(loginResponse.data.user.role, "Executive");
    const { token } = loginResponse.data;
    assert.ok(token);
    const before = await accepted(request, "/applications/A01", { token });
    assert.equal(before.application.screeningStatus, "Pending");
    const submit = (id, body) => request("/results/" + id, { token, method: "PUT", body });
    const absent = await submit("A99", {});
    assert.equal(absent.status, 404);
    assert.equal(absent.data.error.code, "APPLICATION_NOT_FOUND");

    for (const [label, body] of [
      ["missing", {}],
      ["numeric", { decision: 5 }],
    ]) {
      await t.test(label, async (attempt) => {
        const response = await submit("A01", body);
        attempt.diagnostic(
          "PUT /api/results/A01: HTTP " + response.status + " " + response.data.error?.code,
        );
        assert.deepEqual(await accepted(request, "/applications/A01", { token }), before);
        assert.equal(response.status, 400);
        assert.equal(response.data.error.code, "VALIDATION_ERROR");
        assert.deepEqual(Object.keys(response.data.error.fields), ["decision"]);
      });
    }
  });
});
