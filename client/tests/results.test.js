import assert from "node:assert/strict";
import { test } from "node:test";
import { getNotifications, getResults, publishResult, recordResult } from "../src/api/results.js";
import { setSessionToken } from "../src/features/auth/session.js";
import { resultActions } from "../src/features/results/resultDecision.js";

test("publication requires an assessed row with a saved decision matching the current edit", () => {
  const row = { assessment: { score: 4 }, decision: "Pass", publishedAt: null };
  assert.deepEqual(resultActions(row, "Pass"), {
    dirty: false,
    editable: true,
    canSave: false,
    canPublish: true,
  });
  assert.deepEqual(resultActions(row, "Fail"), {
    dirty: true,
    editable: true,
    canSave: true,
    canPublish: false,
  });
  assert.equal(resultActions({ ...row, decision: null }, "").canPublish, false);
  assert.equal(resultActions({ ...row, assessment: null }, "Fail").canSave, false);
  assert.equal(
    resultActions({ ...row, publishedAt: "2026-11-06T00:00:00+07:00" }, "Pass").canPublish,
    false,
  );
  assert.equal(resultActions(row, "Fail", true).editable, false);
});

test("C11 uses authenticated reads and writes only the targeted application", async (t) => {
  setSessionToken("result-session");
  t.after(() => setSessionToken(null));
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  const { signal } = new AbortController();

  await getResults(signal);
  await recordResult("A01", "Pass", signal);
  await recordResult("A02", "Fail", signal);
  await publishResult("A/01", signal);
  await getNotifications(signal);

  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [path, options] }) => [
      path,
      options.method,
      options.body,
      options.signal,
      options.headers.get("Authorization"),
    ]),
    [
      ["/api/results", "GET", undefined, signal, "Bearer result-session"],
      ["/api/results/A01", "PUT", '{"decision":"Pass"}', signal, "Bearer result-session"],
      ["/api/results/A02", "PUT", '{"decision":"Fail"}', signal, "Bearer result-session"],
      [
        "/api/applications/A%2F01/result/publish",
        "POST",
        undefined,
        signal,
        "Bearer result-session",
      ],
      ["/api/notifications", "GET", undefined, signal, "Bearer result-session"],
    ],
  );
});
