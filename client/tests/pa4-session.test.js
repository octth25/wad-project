import assert from "node:assert/strict";
import { test } from "node:test";
import { signIn } from "../src/api/auth.js";
import { request } from "../src/api/http.js";
import { getSessionToken, setSessionToken } from "../src/features/auth/session.js";

const unauthenticated = () =>
  Response.json(
    { error: { code: "UNAUTHENTICATED", message: "Please sign in.", fields: {} } },
    { status: 401 },
  );

test("PA4 an active protected 401 clears the stored session", async (t) => {
  t.after(() => setSessionToken(null));
  setSessionToken("active-token");
  t.mock.method(globalThis, "fetch", async () => unauthenticated());
  await assert.rejects(request("/api/campaign"), { status: 401 });
  assert.equal(getSessionToken(), null);
});

test("PA4 late responses cannot invalidate a new login even if the token text is reused", async (t) => {
  t.after(() => setSessionToken(null));
  setSessionToken("same-token");
  let respond;
  t.mock.method(
    globalThis,
    "fetch",
    () =>
      new Promise((resolve) => {
        respond = resolve;
      }),
  );
  const oldRequest = assert.rejects(request("/api/campaign"), { status: 401 });
  setSessionToken(null);
  setSessionToken("same-token");
  respond(unauthenticated());
  await oldRequest;
  assert.equal(getSessionToken(), "same-token");
});

test("PA4 a login 401, HTTP 500 or network failure leaves an existing session intact", async (t) => {
  t.after(() => setSessionToken(null));
  setSessionToken("active-token");
  t.mock.method(globalThis, "fetch", async (path) => {
    if (path.endsWith("/login")) return unauthenticated();
    if (path.endsWith("/network")) throw new TypeError("disconnected");
    return new Response("failure", { status: 500 });
  });
  await assert.rejects(signIn({ email: "any@example.test", password: "wrong" }), { status: 401 });
  await assert.rejects(request("/api/campaign"), { status: 500 });
  await assert.rejects(request("/api/network"), { code: "NETWORK_ERROR" });
  assert.equal(getSessionToken(), "active-token");
});
