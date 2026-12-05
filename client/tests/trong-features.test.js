import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError } from "../src/api/http.js";
import {
  getAssignedApplicationCv,
  getInterview,
  getMyInterviews,
  submitAssessment,
} from "../src/api/assessments.js";
import { getInterviewSetup, updateInterviewSetup } from "../src/api/interviewSetup.js";
import {
  confirmSchedule,
  exportScheduleCsv,
  generateSchedule,
  getSchedule,
  saveSchedule,
  updateScheduleAssignment,
} from "../src/api/schedules.js";
import { setSessionToken } from "../src/features/auth/session.js";
import {
  ASSESSMENT_FEEDBACK_MAX,
  validateAssessment,
} from "../src/features/interviewer/assessmentValidation.js";

test("C4 interview setup API uses documented authenticated endpoints", async (t) => {
  setSessionToken("exec-c4-token");
  t.after(() => setSessionToken(null));
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ setup: {}, catalog: {} }),
  );
  const { signal } = new AbortController();

  await getInterviewSetup(signal);
  await updateInterviewSetup(
    {
      date: "2026-11-05",
      startsAt: "09:00",
      endsAt: "11:00",
      duration: 20,
      interviewers: [],
      roomIds: [],
    },
    signal,
  );

  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [path, options] }) => [
      path,
      options.method,
      options.signal,
      options.headers.get("Authorization"),
    ]),
    [
      ["/api/interview-setup", "GET", signal, "Bearer exec-c4-token"],
      ["/api/interview-setup", "PUT", signal, "Bearer exec-c4-token"],
    ],
  );
});

test("C8–C9 scheduling API calls documented endpoints with URL encoding and CSV text response", async (t) => {
  setSessionToken("exec-c8-token");
  t.after(() => setSessionToken(null));
  const fetch = t.mock.method(globalThis, "fetch", async (path) => {
    if (path === "/api/schedule/export") return new Response("Application ID,Applicant\r\n");
    return Response.json({ schedule: {} });
  });
  const { signal } = new AbortController();

  await getSchedule(signal);
  await generateSchedule(
    { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 },
    signal,
  );
  await updateScheduleAssignment(
    "A/02",
    { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" },
    signal,
  );
  await saveSchedule(signal);
  await confirmSchedule(signal);
  assert.equal(await exportScheduleCsv(signal), "Application ID,Applicant\r\n");

  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [path, options] }) => [
      path,
      options.method,
      options.body,
      options.signal,
      options.headers.get("Authorization"),
    ]),
    [
      ["/api/schedule", "GET", undefined, signal, "Bearer exec-c8-token"],
      [
        "/api/schedule/generate",
        "POST",
        '{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}',
        signal,
        "Bearer exec-c8-token",
      ],
      [
        "/api/schedule/assignments/A%2F02",
        "PUT",
        '{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}',
        signal,
        "Bearer exec-c8-token",
      ],
      ["/api/schedule/save", "POST", undefined, signal, "Bearer exec-c8-token"],
      ["/api/schedule/confirm", "POST", undefined, signal, "Bearer exec-c8-token"],
      ["/api/schedule/export", "GET", undefined, signal, "Bearer exec-c8-token"],
    ],
  );
});

test("C10 interviewer API calls documented endpoints and downloads CV as PDF blob", async (t) => {
  setSessionToken("interviewer-c10-token");
  t.after(() => setSessionToken(null));
  const fetch = t.mock.method(globalThis, "fetch", async (path) => {
    if (path.endsWith("/cv")) {
      return new Response("%PDF-1.4", { headers: { "Content-Type": "application/pdf" } });
    }
    return Response.json({ interview: {} });
  });
  const { signal } = new AbortController();

  await getMyInterviews(signal);
  await getInterview("A/01", signal);
  await submitAssessment("A/01", { score: 5, feedback: "Strong preparation." }, signal);
  const cvBlob = await getAssignedApplicationCv("A/01", signal);
  assert.equal(await cvBlob.text(), "%PDF-1.4");

  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [path, options] }) => [
      path,
      options.method,
      options.body,
      options.signal,
      options.headers.get("Authorization"),
    ]),
    [
      ["/api/interviews/mine", "GET", undefined, signal, "Bearer interviewer-c10-token"],
      ["/api/interviews/A%2F01", "GET", undefined, signal, "Bearer interviewer-c10-token"],
      [
        "/api/interviews/A%2F01/assessment",
        "POST",
        '{"score":5,"feedback":"Strong preparation."}',
        signal,
        "Bearer interviewer-c10-token",
      ],
      ["/api/applications/A%2F01/cv", "GET", undefined, signal, "Bearer interviewer-c10-token"],
    ],
  );
});

test("C10 assessment validation checks integer score 1–5 and trimmed feedback 1–2000 chars", () => {
  assert.deepEqual(validateAssessment({ score: "5", feedback: "  Strong preparation.  " }), {});
  assert.ok(validateAssessment({ score: "", feedback: "Valid" }).score);
  assert.ok(validateAssessment({ score: "0", feedback: "Valid" }).score);
  assert.ok(validateAssessment({ score: "6", feedback: "Valid" }).score);
  assert.ok(validateAssessment({ score: "3.5", feedback: "Valid" }).score);
  assert.ok(validateAssessment({ score: "4", feedback: "   " }).feedback);
  assert.ok(
    validateAssessment({ score: "4", feedback: "x".repeat(ASSESSMENT_FEEDBACK_MAX + 1) }).feedback,
  );
  assert.deepEqual(
    validateAssessment({ score: "1", feedback: "x".repeat(ASSESSMENT_FEEDBACK_MAX) }),
    {},
  );
});

test("ApiError from http.js preserves applicationIds on 409 CONFIRMATION_BLOCKED", async (t) => {
  setSessionToken("exec-c9-token");
  t.after(() => setSessionToken(null));
  t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      {
        error: {
          code: "CONFIRMATION_BLOCKED",
          message: "Review every application before confirmation.",
          applicationIds: ["A02"],
          fields: {},
        },
      },
      { status: 409 },
    ),
  );

  await assert.rejects(confirmSchedule(), (error) => {
    assert.ok(error instanceof ApiError);
    assert.equal(error.status, 409);
    assert.equal(error.code, "CONFIRMATION_BLOCKED");
    assert.equal(error.message, "Review every application before confirmation.");
    assert.deepEqual(error.fields, {});
    assert.deepEqual(error.applicationIds, ["A02"]);
    return true;
  });
});
