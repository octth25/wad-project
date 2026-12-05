import assert from "node:assert/strict";
import { test } from "node:test";
import { getPublicCampaign } from "../src/api/campaigns.js";
import { applyPath } from "../src/features/campaigns/paths.js";
import { setSessionToken } from "../src/features/auth/session.js";

test("campaign browsing uses the public endpoint and keeps its abort signal", async (t) => {
  setSessionToken("fixture-token");
  t.after(() => setSessionToken(null));
  const signal = new AbortController().signal;
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ campaign: { id: "C01" } }),
  );
  assert.deepEqual(await getPublicCampaign(signal), { campaign: { id: "C01" } });
  const [path, options] = fetch.mock.calls[0].arguments;
  assert.equal(path, "/api/campaign/public");
  assert.equal(options.headers.has("Authorization"), false);
  assert.equal(options.signal, signal);
});

test("each Apply link targets its own position", () => {
  assert.equal(applyPath("content"), "/positions/content/apply");
  assert.equal(applyPath("community/next"), "/positions/community%2Fnext/apply");
});
