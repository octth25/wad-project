import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiError, request } from "../src/api/http.js";
import { setSessionToken } from "../src/features/auth/session.js";
import { getReturnPath } from "../src/features/auth/paths.js";

test("request adds the Bearer token and supports JSON and cancellation", async (t) => {
  const controller = new AbortController();
  setSessionToken("fixture-token");
  t.after(() => setSessionToken(null));
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ draft: { id: "C01" } }),
  );

  assert.deepEqual(
    await request("/api/campaign/draft", {
      method: "PUT",
      body: { title: "Campaign" },
      signal: controller.signal,
    }),
    { draft: { id: "C01" } },
  );
  const [path, options] = fetch.mock.calls[0].arguments;
  assert.equal(path, "/api/campaign/draft");
  assert.equal(options.headers.get("Authorization"), "Bearer fixture-token");
  assert.equal(options.headers.get("Content-Type"), "application/json");
  assert.equal(options.body, '{"title":"Campaign"}');
  assert.equal(options.signal, controller.signal);
});

test("request rejects non-API paths and keeps structured API errors", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Check the submitted fields.",
          fields: { quota: "Use a positive integer." },
        },
      },
      { status: 400 },
    ),
  );

  for (const path of [
    "https://example.test/api/auth/me",
    "//example.test/api/auth/me",
    "/api/../login",
  ]) {
    await assert.rejects(request(path), TypeError);
  }
  assert.equal(fetch.mock.callCount(), 0);
  await assert.rejects(
    request("/api/campaign/draft"),
    (error) =>
      error instanceof ApiError &&
      error.status === 400 &&
      error.code === "VALIDATION_ERROR" &&
      error.fields.quota === "Use a positive integer.",
  );
});

test("request can read PDF payloads and handles an unavailable proxy", async (t) => {
  const fetch = t.mock.method(
    globalThis,
    "fetch",
    async () =>
      new Response("%PDF", {
        headers: { "Content-Type": "application/pdf" },
      }),
  );
  assert.equal(
    await (await request("/api/applications/A01/cv", { responseType: "blob" })).text(),
    "%PDF",
  );
  fetch.mock.mockImplementation(async () => new Response("Bad Gateway", { status: 502 }));
  await assert.rejects(request("/api/campaign/public"), { status: 502, code: "HTTP_ERROR" });
});

test("return paths allow internal deep links and reject external or looping redirects", () => {
  assert.equal(
    getReturnPath("/positions/content/apply?from=campaign#form"),
    "/positions/content/apply?from=campaign#form",
  );
  for (const path of [
    "//example.test",
    "/\\example.test",
    "https://example.test",
    "/login?returnTo=/login",
    "/a/../login",
    "/a/..//example.test",
  ]) {
    assert.equal(getReturnPath(path), null);
  }
});
