import assert from "node:assert/strict";
import { File } from "node:buffer";
import { test } from "node:test";
import { applyForPosition, downloadApplicationCv } from "../src/api/applications.js";
import { ApiError } from "../src/api/http.js";
import {
  encodePdf,
  fieldError,
  validateApplication,
} from "../src/features/applicant/applicationForm.js";
import { setSessionToken } from "../src/features/auth/session.js";

const demoPdf = "%PDF-1.4\n%%EOF\n";
const values = {
  student: { name: "Student A", studentId: "001", email: "a@example.test" },
  motivation: Array(300).fill("word").join(" "),
  availabilityIds: ["morning"],
};
const pdf = new File([demoPdf], "example.pdf", { type: "application/pdf" });

test("application validation checks the documented form boundaries", () => {
  assert.deepEqual(validateApplication(values, pdf, values.student.email), {});
  const errors = validateApplication(
    {
      ...values,
      student: { ...values.student, email: "other@example.test" },
      motivation: values.motivation + " extra",
      availabilityIds: [],
    },
    new File(["text"], "example.txt", { type: "text/plain" }),
    values.student.email,
  );
  assert.deepEqual(Object.keys(errors).sort(), [
    "availabilityIds",
    "cv",
    "motivation",
    "student.email",
  ]);
  const tooLarge = new File([new Uint8Array(5 * 1024 * 1024 + 1)], "large.pdf", {
    type: "application/pdf",
  });
  assert.ok(validateApplication(values, tooLarge, values.student.email).cv);
});

test("the PDF encoder checks file content and produces canonical base64", async () => {
  assert.equal(await encodePdf(pdf), Buffer.from(demoPdf).toString("base64"));
  await assert.rejects(() => encodePdf(new File(["not a PDF"], "fake.pdf")), /PDF/);
  const bytes = new Uint8Array(5 * 1024 * 1024);
  bytes.set(new TextEncoder().encode("%PDF-"));
  bytes.set(new TextEncoder().encode("%%EOF"), bytes.length - 5);
  assert.equal(
    await encodePdf(new File([bytes], "limit.pdf")),
    Buffer.from(bytes).toString("base64"),
  );
});

test("server field paths resolve to the related form control", () => {
  const fields = {
    "student.studentId": "ID error",
    "cv.base64": "PDF error",
    "availabilityIds.0": "Slot error",
  };
  assert.equal(fieldError(fields, "student.studentId"), "ID error");
  assert.equal(fieldError(fields, "cv"), "PDF error");
  assert.equal(fieldError(fields, "availabilityIds"), "Slot error");
});

test("application API accepts both create and duplicate responses and authenticates PDF reads", async (t) => {
  setSessionToken("applicant-session");
  t.after(() => setSessionToken(null));
  const fetch = t.mock.method(globalThis, "fetch", async (path, options) => {
    assert.equal(options.headers.get("Authorization"), "Bearer applicant-session");
    if (path.endsWith("/cv"))
      return new Response(demoPdf, { headers: { "Content-Type": "application/pdf" } });
    const body = JSON.parse(options.body);
    if (Object.keys(body).length === 1) {
      return Response.json({ application: { id: "A01" }, existing: true });
    }
    return Response.json({ application: { id: "A03" }, existing: false }, { status: 201 });
  });
  const { signal } = new AbortController();
  const payload = {
    ...values,
    positionId: "events",
    cv: { name: pdf.name, mediaType: pdf.type, base64: await encodePdf(pdf) },
  };
  assert.deepEqual(await applyForPosition(payload, signal), {
    application: { id: "A03" },
    existing: false,
  });
  assert.deepEqual(await applyForPosition({ positionId: "content" }, signal), {
    application: { id: "A01" },
    existing: true,
  });
  assert.equal(await (await downloadApplicationCv("A/01", signal)).text(), demoPdf);
  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [path, options] }) => [
      path,
      options.method,
      options.signal,
    ]),
    [
      ["/api/applications", "POST", signal],
      ["/api/applications", "POST", signal],
      ["/api/applications/A%2F01/cv", "GET", signal],
    ],
  );
});

test("R3 duplicate conflict provides the existing application for navigation", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      {
        error: {
          code: "APPLICATION_ALREADY_EXISTS",
          message: "Duplicate application.",
          fields: {},
          existingApplicationId: "A01",
        },
      },
      { status: 409 },
    ),
  );
  const body = { positionId: "content" };

  assert.deepEqual(await applyForPosition(body), { application: { id: "A01" }, existing: true });
  assert.equal(fetch.mock.callCount(), 1);
  assert.equal(fetch.mock.calls[0].arguments[1].body, JSON.stringify(body));
});

test("R3 invalid duplicate IDs and other submission errors remain errors", async (t) => {
  const body = { positionId: "events" };
  const response = t.mock.method(globalThis, "fetch");
  for (const [status, code, existingApplicationId, fields] of [
    [409, "APPLICATION_ALREADY_EXISTS", undefined, {}],
    [409, "APPLICATION_ALREADY_EXISTS", 1, {}],
    [409, "APPLICATION_ALREADY_EXISTS", "", {}],
    [409, "APPLICATION_ALREADY_EXISTS", "..", {}],
    [409, "APPLICATION_ALREADY_EXISTS", "A01/", {}],
    [400, "APPLICATION_ALREADY_EXISTS", "A01", {}],
    [409, "APPLICATIONS_NOT_OPEN", "A01", {}],
    [400, "VALIDATION_ERROR", undefined, { motivation: "Required" }],
  ]) {
    response.mock.mockImplementation(async () =>
      Response.json(
        {
          error: { code, message: "Submission failed.", fields, existingApplicationId },
        },
        { status },
      ),
    );
    await assert.rejects(applyForPosition(body), (error) => {
      assert.ok(error instanceof ApiError);
      assert.equal(error.status, status);
      assert.equal(error.code, code);
      assert.deepEqual(error.fields, fields);
      return true;
    });
  }
});
