import assert from "node:assert/strict";
import { test } from "node:test";
import {
  exportScreening,
  getScreening,
  getScreeningSchedule,
  readScreeningQuery,
  screeningParams,
  updateScreening,
} from "../src/api/screening.js";
import { setSessionToken } from "../src/features/auth/session.js";

test("screening URL state preserves valid search, status, sort and paging", () => {
  const query = readScreeningQuery(
    "?q=Nguy%E1%BB%85n+Minh&status=Rejected&sort=name-asc&page=2&pageSize=1",
  );
  assert.deepEqual(query, {
    q: "Nguyễn Minh",
    status: "Rejected",
    sort: "name-asc",
    page: 2,
    pageSize: 1,
  });
  assert.deepEqual(readScreeningQuery(screeningParams(query).toString()), query);
  assert.deepEqual(readScreeningQuery("?status=Pass&sort=other&page=-1&pageSize=101"), {
    q: "",
    status: "",
    sort: "submitted-desc",
    page: 1,
    pageSize: 20,
  });
});

test("list, CSV, schedule and note clearing use documented authenticated requests", async (t) => {
  setSessionToken("executive-session");
  t.after(() => setSessionToken(null));
  const fetch = t.mock.method(globalThis, "fetch", async (path) => {
    if (path.startsWith("/api/screening/export")) return new Response("CSV content");
    return Response.json({ ok: true });
  });
  const query = readScreeningQuery("?q=Student+A&status=Shortlisted&sort=id-asc&page=2&pageSize=1");
  const { signal } = new AbortController();
  await getScreening(query, signal);
  assert.equal(await exportScreening(query, signal), "CSV content");
  await getScreeningSchedule(signal);
  await updateScreening("A/01", { decision: "Shortlisted", internalNote: "" }, signal);
  assert.deepEqual(
    fetch.mock.calls.map(({ arguments: [path, options] }) => [
      path,
      options.method,
      options.body,
      options.signal,
      options.headers.get("Authorization"),
    ]),
    [
      [
        "/api/screening?q=Student+A&status=Shortlisted&sort=id-asc&page=2&pageSize=1",
        "GET",
        undefined,
        signal,
        "Bearer executive-session",
      ],
      [
        "/api/screening/export?q=Student+A&status=Shortlisted&sort=id-asc",
        "GET",
        undefined,
        signal,
        "Bearer executive-session",
      ],
      ["/api/schedule", "GET", undefined, signal, "Bearer executive-session"],
      [
        "/api/screening/A%2F01",
        "PATCH",
        '{"decision":"Shortlisted","internalNote":""}',
        signal,
        "Bearer executive-session",
      ],
    ],
  );
});
