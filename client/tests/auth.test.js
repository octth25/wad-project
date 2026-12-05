import assert from "node:assert/strict";
import { test } from "node:test";
import { signIn } from "../src/api/auth.js";
import { validateCredentials } from "../src/features/auth/credentials.js";
import { setSessionToken } from "../src/features/auth/session.js";

test("login validates required fields and the contract length limits", () => {
  assert.deepEqual(Object.keys(validateCredentials({ email: "", password: "" })), [
    "email",
    "password",
  ]);
  assert.deepEqual(
    Object.keys(validateCredentials({ email: "x".repeat(255), password: "x".repeat(129) })),
    ["email", "password"],
  );
  assert.deepEqual(
    Object.keys(validateCredentials({ email: "bad-email", password: "valid" }, true)),
    ["email"],
  );
  assert.deepEqual(validateCredentials({ email: "user@example.test", password: "pass" }), {});
});

test("login sends its cancellation signal and no previous user's Bearer token", async (t) => {
  setSessionToken("old-token");
  t.after(() => setSessionToken(null));
  const signal = new AbortController().signal;
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ token: "new-token", user: {} }),
  );
  await signIn({ email: "user@example.test", password: "pass" }, signal);
  const [url, options] = fetch.mock.calls[0].arguments;
  assert.equal(url, "/api/auth/login");
  assert.equal(options.signal, signal);
  assert.equal(options.headers.has("Authorization"), false);
});
