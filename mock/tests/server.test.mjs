import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { test } from "node:test";

const credentials = {
  executive: { email: "executive@example.test", password: "wad-hcmus2026" },
  applicant: { email: "student-a@example.test", password: "wad-hcmus2026" },
  interviewer: { email: "interviewer-content@example.test", password: "wad-hcmus2026" },
  commsInterviewer: { email: "interviewer-comms@example.test", password: "wad-hcmus2026" },
};
const params = { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 };
const cases = JSON.parse(await readFile(new URL("./applications.json", import.meta.url), "utf8"));

async function start(t, mode = "normal", scenario = "seeded") {
  const child = spawn(process.execPath, ["mock/server.mjs"], {
    env: { ...process.env, MOCK_MODE: mode, MOCK_SCENARIO: scenario, PORT: "0" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  const closed = once(child, "close");
  t.after(async () => {
    child.kill();
    await closed;
  });
  const base = await new Promise((resolve, reject) => {
    let output = "";
    let error = "";
    child.stdout.on("data", (chunk) => {
      output += chunk;
      const match = output.match(/listening at (http:\/\/[^\s]+)/);
      if (match) resolve(match[1]);
    });
    child.stderr.on("data", (chunk) => {
      error += chunk;
    });
    child.once("error", reject);
    child.once("close", (code) => reject(new Error(`Mock exited with ${code}: ${error}`)));
  });
  async function request(path, { method = "GET", token, body } = {}) {
    const headers = token ? { Authorization: `Bearer ${token}` } : {};
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(`${base}/api${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const type = response.headers.get("content-type");
    const data = type?.startsWith("application/json")
      ? await response.json()
      : await response.text();
    return { status: response.status, data, type };
  }
  const login = async (role) => {
    const { status, data } = await request("/auth/login", {
      method: "POST",
      body: credentials[role],
    });
    assert.equal(status, 200);
    return data.token;
  };
  return { request, login };
}

test(
  "roles, validation, scheduling guards and published outcomes in a single normal session",
  { timeout: 30000 },
  async (t) => {
    const { request, login } = await start(t);
    const [exec, applicant, interviewer, commsInterviewer] = await Promise.all(
      Object.keys(credentials).map(login),
    );
    async function api(path, { status = 200, ...options } = {}) {
      const result = await request(path, options);
      assert.equal(
        result.status,
        status,
        `${options.method ?? "GET"} ${path}: ${JSON.stringify(result.data)}`,
      );
      return result.data;
    }
    const post = (path, body, status) => api(path, { method: "POST", token: exec, body, status });
    const review = (id, body, status) =>
      api(`/screening/${id}`, { method: "PATCH", token: exec, body, status });
    const assign = (id, body, status) =>
      api(`/schedule/assignments/${id}`, { method: "PUT", token: exec, body, status });
    const submit = (body, status) =>
      api("/applications", { method: "POST", token: applicant, body, status });
    const recordResult = (id, decision, status) =>
      api(`/results/${id}`, {
        method: "PUT",
        token: exec,
        body: { decision },
        status,
      });
    const publishPath = (id) => `/applications/${id}/result/publish`;
    const publishResult = (id, status) => post(publishPath(id), undefined, status);
    async function assertResultEligibilityError(id, status, code) {
      const [recordError, publishError] = await Promise.all([
        recordResult(id, "Fail", status),
        publishResult(id, status),
      ]);
      for (const response of [recordError, publishError]) {
        assert.equal(response.error.code, code);
        assert.deepEqual(response.error.fields, {});
      }
    }
    const setup = await api("/interview-setup", { token: exec });
    const saveSetup = (body) => api("/interview-setup", { method: "PUT", token: exec, body });

    await api("/campaign", { status: 401 });
    await api("/screening", { token: applicant, status: 403 });
    await api("/applications/A01/cv", { token: interviewer, status: 403 });
    assert.deepEqual((await api("/interviews/mine", { token: interviewer })).interviews, []);

    const { campaign } = await api("/campaign/public");
    const { title, description, instructions, opensOn, closesOn, departments } = campaign;
    const goodDraft = { title, description, instructions, opensOn, closesOn, departments };
    const badDraft = structuredClone(goodDraft);
    badDraft.departments[0].positions[0].quota = 0;
    const draft = (body) =>
      api("/campaign/draft", {
        method: "PUT",
        token: exec,
        body,
        status: body === badDraft ? 400 : 200,
      });
    const bad = await draft(badDraft);
    assert.ok(bad.error.fields["departments.0.positions.0.quota"]);
    const changedTitle = title + " — updated";
    const extraPosition = { ...departments[1].positions[0], id: "extra", title: "Extra position" };
    const editedDepartments = [
      departments[0],
      { ...departments[1], positions: [...departments[1].positions, extraPosition] },
    ];
    await draft({ ...goodDraft, title: changedTitle, departments: editedDepartments });
    assert.equal((await api("/campaign/public")).campaign.title, title);
    await post("/campaign/publish");
    assert.equal((await api("/campaign/public")).campaign.title, changedTitle);

    const tooLong = await submit({ ...cases, motivation: Array(301).fill("word").join(" ") }, 400);
    assert.ok(tooLong.error.fields.motivation);
    const badPdf = await submit({ ...cases, cv: { ...cases.cv, base64: "dGV4dA==" } }, 400);
    assert.ok(badPdf.error.fields["cv.base64"]);
    const oversized = await submit(
      {
        ...cases,
        cv: { ...cases.cv, base64: Buffer.alloc(5 * 1024 * 1024 + 1).toString("base64") },
      },
      400,
    );
    assert.ok(oversized.error.fields["cv.base64"]);
    const created = await submit({ ...cases, motivation: Array(300).fill("word").join(" ") }, 201);
    assert.equal(created.application.id, "A03");
    assert.deepEqual(
      (await submit({ positionId: "events" }, 200)).application,
      created.application,
    );

    await review("A01", { decision: "Shortlisted", internalNote: "Executive only" });
    assert.equal(
      (await api("/applications/A02", { token: applicant })).application.screeningStatus,
      "Pending",
    );
    assert.equal(
      "internalNote" in (await api("/applications/A01", { token: applicant })).application,
      false,
    );
    await assertResultEligibilityError("A02", 409, "APPLICATION_NOT_SHORTLISTED");
    await assertResultEligibilityError("unknown", 404, "APPLICATION_NOT_FOUND");
    await review("A02", { decision: "Shortlisted" });
    await saveSetup({ ...setup.setup, interviewers: [] });
    const { schedule: noQualification } = await post("/schedule/generate", params);
    assert.equal(noQualification.rows[0].reason, "No qualified interviewer.");
    await saveSetup({
      ...setup.setup,
      interviewers: setup.setup.interviewers.map((person) => ({
        ...person,
        availabilityIds: ["afternoon"],
      })),
    });
    const { schedule: noAvailability } = await post("/schedule/generate", params);
    assert.equal(
      noAvailability.rows[0].reason,
      "No shared applicant and interviewer availability.",
    );
    await saveSetup({ ...setup.setup, roomIds: [] });
    const { schedule: noRoom } = await post("/schedule/generate", params);
    assert.equal(noRoom.rows[0].reason, "No selected room available at a shared time.");
    await saveSetup(setup.setup);
    const { schedule: generated } = await post("/schedule/generate", params);
    assert.equal(generated.counts.proposed, 2);
    assert.equal(generated.rows[0].endsAt, generated.rows[1].startsAt);
    assert.equal(
      (await api("/applications/A01", { token: applicant })).application.interview,
      null,
    );
    assert.deepEqual((await api("/results", { token: exec })).results, []);
    await assertResultEligibilityError("A01", 409, "SCHEDULE_NOT_CONFIRMED");
    await post("/schedule/save");
    assert.deepEqual((await post("/schedule/confirm", undefined, 409)).error.applicationIds, []);
    await post("/demo/advance");
    const closed = await submit({ ...cases, positionId: "extra" }, 409);
    assert.equal(closed.error.code, "APPLICATIONS_NOT_OPEN");
    assert.deepEqual((await post("/schedule/confirm", undefined, 409)).error.applicationIds, [
      "A03",
    ]);
    await review("A03", { decision: "Rejected" });

    await assign("A02", { interviewerId: "U-CONTENT", roomId: "R201", startsAt: "09:20" }, 400);
    const { schedule: partial } = await assign("A02", {
      interviewerId: "U-COMMS",
      roomId: "R202",
      startsAt: "09:10",
    });
    assert.equal(partial.counts.conflict, 2);
    assert.equal(partial.rows[0].reason, "Overlapping applicant.");
    await saveSetup({
      ...setup.setup,
      interviewers: [
        { ...setup.setup.interviewers[0], positionIds: ["content", "communications"] },
        setup.setup.interviewers[1],
      ],
    });
    const { schedule: shared } = await assign("A02", {
      interviewerId: "U-CONTENT",
      roomId: "R201",
      startsAt: "09:10",
    });
    assert.equal(shared.rows[1].reason, "Overlapping applicant, interviewer, room.");
    await post("/schedule/save");
    assert.deepEqual((await post("/schedule/confirm", undefined, 409)).error.applicationIds, [
      "A01",
      "A02",
    ]);
    await assign("A02", { assignment: null });
    await post("/schedule/save");
    assert.deepEqual((await post("/schedule/confirm", undefined, 409)).error.applicationIds, [
      "A02",
    ]);
    await assign("A02", { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" });

    await saveSetup({ ...setup.setup, roomIds: ["R201"] });
    const { schedule: invalidated } = await api("/schedule", { token: exec });
    assert.equal(invalidated.saved, false);
    assert.equal(invalidated.rows[1].status, "Unassigned");
    await assign("A02", { interviewerId: "U-COMMS", roomId: "R201", startsAt: "09:20" });
    await post("/schedule/save");
    const { schedule: confirmed } = await post("/schedule/confirm");
    assert.equal(confirmed.status, "Confirmed");
    const scheduleCsv = await request("/schedule/export", { token: exec });
    assert.equal(scheduleCsv.type, "text/csv; charset=utf-8");
    assert.match(scheduleCsv.data, /"A02".*"09:20","09:40","Proposed"/);
    const screeningCsv = await request("/screening/export?status=Rejected", { token: exec });
    assert.equal(screeningCsv.type, "text/csv; charset=utf-8");
    assert.match(screeningCsv.data, /"A03".*"Rejected"/);
    assert.doesNotMatch(screeningCsv.data, /A01|Executive only/);
    await post("/schedule/generate", params, 409);
    await review("A01", { internalNote: "No update after confirm" }, 409);
    assert.equal(
      (await api("/applications/A02", { token: applicant })).application.interview.startsAt,
      "09:20",
    );
    const pdf = await request("/applications/A01/cv", { token: interviewer });
    assert.equal(pdf.type, "application/pdf");
    assert.match(pdf.data, /^%PDF/);
    await api("/applications/A02/cv", { token: interviewer, status: 403 });
    await api("/interviews/A02", { token: interviewer, status: 403 });

    const { results: awaitingAssessments } = await api("/results", { token: exec });
    assert.deepEqual(
      awaitingAssessments.map(({ applicationId, assessment }) => [applicationId, assessment]),
      [
        ["A01", null],
        ["A02", null],
      ],
    );
    await assertResultEligibilityError("A01", 409, "ASSESSMENT_REQUIRED");
    await assertResultEligibilityError("A03", 409, "APPLICATION_NOT_SHORTLISTED");
    await api(publishPath("A01"), { method: "POST", token: applicant, status: 403 });

    const assessment = (status) =>
      api("/interviews/A01/assessment", {
        token: interviewer,
        status,
        method: "POST",
        body: { score: 5, feedback: "Strong writing." },
      });
    assert.equal((await assessment(409)).error.code, "INTERVIEW_NOT_FINISHED");
    await post("/demo/advance");
    await assessment(201);
    assert.equal((await assessment(409)).error.code, "ASSESSMENT_EXISTS");
    await api("/interviews/A02/assessment", {
      token: commsInterviewer,
      status: 201,
      method: "POST",
      body: { score: 3, feedback: "More outreach examples." },
    });
    assert.equal((await publishResult("A01", 409)).error.code, "RESULT_NOT_RECORDED");
    assert.ok((await recordResult("A01", "Pending", 400)).error.fields.decision);
    const { result: draftA01 } = await recordResult("A01", "Pass");
    const { result: draftA02 } = await recordResult("A02", "Fail");
    assert.deepEqual(
      [draftA01.decision, draftA01.publishedAt, draftA02.decision, draftA02.publishedAt],
      ["Pass", null, "Fail", null],
    );
    const applicantView = async (id) =>
      (await api(`/applications/${id}`, { token: applicant })).application;
    assert.equal((await applicantView("A01")).result, null);
    assert.equal((await applicantView("A02")).result, null);
    assert.deepEqual((await api("/notifications", { token: applicant })).notifications, []);

    const published = { result: { ...draftA01, publishedAt: "2026-11-06T00:00:00+07:00" } };
    assert.deepEqual(await Promise.all([publishResult("A01"), publishResult("A01")]), [
      published,
      published,
    ]);
    assert.deepEqual(await publishResult("A01"), published);
    assert.equal((await recordResult("A01", "Pass", 409)).error.code, "RESULT_PUBLISHED");
    assert.deepEqual((await api("/results", { token: exec })).results, [
      published.result,
      draftA02,
    ]);
    assert.equal((await applicantView("A01")).result, "Pass");
    assert.equal((await applicantView("A02")).result, null);
    const rejected = await applicantView("A03");
    assert.equal(rejected.screeningStatus, "Rejected");
    assert.equal(rejected.result, null);
    assert.deepEqual((await api("/notifications", { token: applicant })).notifications, [
      {
        id: "N-A01",
        applicationId: "A01",
        positionTitle: "Content",
        result: "Pass",
        publishedAt: published.result.publishedAt,
      },
    ]);
  },
);

test("mock modes, restart-safe token and reset", { timeout: 18000 }, async (t) => {
  const normal = await start(t);
  const token = await normal.login("executive");
  assert.equal(
    (await normal.request("/demo/advance", { method: "POST", token })).data.phase,
    "Closed",
  );

  const empty = await start(t, "empty");
  const { data: publicData } = await empty.request("/campaign/public");
  assert.equal(publicData.campaign.acceptingApplications, true);
  assert.deepEqual(publicData.campaign.departments, []);
  const { data: setup } = await empty.request("/interview-setup", { token });
  assert.deepEqual(setup.setup.interviewers, []);
  assert.deepEqual(setup.catalog.rooms, []);
  const { data: screening } = await empty.request("/screening", { token });
  assert.deepEqual(screening.applications, []);
  assert.equal(screening.total, 0);
  assert.deepEqual(screening.stats, {
    applications: 0,
    applicants: 0,
    pending: 0,
    shortlisted: 0,
    rejected: 0,
  });
  const exported = await empty.request("/screening/export", { token });
  assert.equal(exported.data.trimEnd().split("\n").length, 1);
  await empty.request("/demo/advance", { method: "POST", token });
  const confirmationError = await empty.request("/schedule/confirm", { method: "POST", token });
  assert.equal(confirmationError.status, 409);
  assert.deepEqual(confirmationError.data.error.applicationIds, []);

  const error = await start(t, "error");
  assert.equal(await error.login("executive"), token);
  assert.deepEqual(await error.request("/campaign/public", { token }), {
    status: 500,
    data: { error: { code: "MOCK_ERROR", message: "The mock is in error mode.", fields: {} } },
    type: "application/json; charset=utf-8",
  });

  const slow = await start(t, "slow");
  const then = performance.now();
  const { status, data } = await slow.request("/campaign", { token });
  assert.equal(status, 200);
  assert.equal(data.phase, "Open");
  assert.ok(performance.now() - then >= 1800, "slow mode delays requests");
});

test(
  "first-run creates and publishes one campaign, then completes recruitment without resetting",
  { timeout: 20000 },
  async (t) => {
    const { request, login } = await start(t, "normal", "first-run");
    const [exec, applicant, interviewer] = await Promise.all(Object.keys(credentials).map(login));
    const api = async (path, token, method = "GET", body, expected = 200) => {
      const { status, data } = await request(path, { token, method, body });
      assert.equal(status, expected, `${method} ${path}: ${JSON.stringify(data)}`);
      return data;
    };
    const campaign = await api("/campaign", exec);
    assert.equal(campaign.published, null);
    assert.equal(campaign.draft, null);
    assert.deepEqual(campaign.club, { id: "sab", name: "Student Activities Board — SAB" });
    assert.equal(campaign.phase, "NotPublished");
    assert.equal(campaign.locked, false);
    assert.equal(campaign.canAdvance, false);
    await api("/campaign/public", undefined, "GET", undefined, 404);
    await api("/demo/advance", exec, "POST", undefined, 409);
    await api("/interview-setup", exec, "PUT", {}, 409);
    assert.deepEqual((await api("/applications/mine", applicant)).applications, []);

    const position = {
      quota: 2,
      description: "Organize club activities",
      requirements: "Teamwork",
    };
    const draft = {
      title: "First ClubFlow campaign",
      description: "Activities this semester",
      instructions: "Upload your CV",
      opensOn: "2026-10-15",
      closesOn: "2026-10-30",
      departments: [
        {
          id: "media",
          name: "Media",
          positions: [
            { ...position, id: "content", title: "Content" },
            { ...position, id: "communications", title: "Communications" },
          ],
        },
      ],
    };
    const saved = (await api("/campaign/draft", exec, "PUT", draft)).draft;
    assert.equal((await api("/campaign", exec)).draft.id, saved.id);
    await api("/campaign/public", undefined, "GET", undefined, 404);
    const published = (await api("/campaign/publish", exec, "POST")).campaign;
    assert.equal(published.id, saved.id);
    assert.equal((await api("/campaign/public")).campaign.acceptingApplications, true);
    assert.equal((await api("/campaign", exec)).draft, null);
    assert.deepEqual((await api("/applications/mine", applicant)).applications, []);
    for (const [positionId, id] of [
      ["content", "A01"],
      ["communications", "A02"],
    ]) {
      const { application } = await api(
        "/applications",
        applicant,
        "POST",
        { ...cases, positionId },
        201,
      );
      assert.equal(application.id, id);
      await api(`/screening/${id}`, exec, "PATCH", { decision: "Shortlisted" });
    }
    await api("/interview-setup", exec, "PUT", {
      ...params,
      interviewers: [
        {
          id: "U-CONTENT",
          positionIds: ["content", "communications"],
          availabilityIds: ["morning"],
        },
      ],
      roomIds: ["R201"],
    });
    assert.equal((await api("/demo/advance", exec, "POST")).phase, "Closed");
    await api("/schedule/generate", exec, "POST", params);
    await api("/schedule/save", exec, "POST");
    await api("/schedule/confirm", exec, "POST");
    assert.equal((await api("/campaign", exec)).locked, true);
    await api("/campaign/draft", exec, "PUT", draft, 409);
    assert.equal((await api("/demo/advance", exec, "POST")).phase, "PostInterview");
    for (const applicationId of ["A01", "A02"]) {
      await api(
        `/interviews/${applicationId}/assessment`,
        interviewer,
        "POST",
        { score: 5, feedback: "Ready" },
        201,
      );
      await api(`/results/${applicationId}`, exec, "PUT", { decision: "Pass" });
    }
    for (const id of ["A01", "A02"]) await api(`/applications/${id}/result/publish`, exec, "POST");
    assert.deepEqual(
      (await api("/applications/mine", applicant)).applications.map(({ id, result }) => [
        id,
        result,
      ]),
      [
        ["A01", "Pass"],
        ["A02", "Pass"],
      ],
    );
  },
);
