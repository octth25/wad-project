import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import jwt from "jsonwebtoken";
import { withHttpApp } from "./helpers/app.mjs";
import { demoEmails, demoPassword, login, seeded } from "./helpers/fixtures.mjs";

test("S1 login injection cannot sign in or alter accounts", async (t) => {
  await withHttpApp(t, seeded(), async ({ request, pool }) => {
    const control = await login(request, ` ${demoEmails.exec.toUpperCase()} `);
    assert.equal(control.status, 200);
    assert.equal(control.data.user.role, "Executive");
    const wrong = await login(request, demoEmails.exec, "wrong-password");
    const unknown = await login(request, "unknown@example.test");
    assert.equal(wrong.status, 401);
    assert.deepEqual(wrong.data, {
      error: { code: "INVALID_CREDENTIALS", message: "Check the email and password.", fields: {} },
    });
    assert.deepEqual(unknown.data, wrong.data);
    for (const payload of ["' OR '1'='1", "'; DROP TABLE users; --"]) {
      const attempt = await login(request, payload);
      assert.equal(attempt.status, 401);
      assert.deepEqual(attempt.data, wrong.data);
    }
    const malformed = await login(request, { eq: demoEmails.exec });
    assert.equal(malformed.status, 400);
    assert.ok(malformed.data.error.fields.email);
    const accounts = await pool.query("SELECT id, password_hash FROM users");
    assert.equal(accounts.rowCount, 5);
    assert.equal(new Set(accounts.rows.map(({ password_hash }) => password_hash)).size, 5);
    assert.ok(
      accounts.rows.every(
        ({ password_hash }) =>
          password_hash.startsWith("scrypt$") && !password_hash.includes(demoPassword),
      ),
    );
    assert.equal((await login(request)).status, 200);
  });
});

test("S2 missing JWT secret prevents startup", async (t) => {
  await withHttpApp(t, seeded(), async ({ config, uploadDir }) => {
    const env = { ...process.env, DATABASE_URL: config.databaseUrl };
    delete env.JWT_SECRET;
    // A developer's server/.env is now read even from the disposable working directory.
    if (existsSync(new URL("../.env", import.meta.url))) env.JWT_SECRET = "";
    const command = fileURLToPath(new URL("../src/index.mjs", import.meta.url));
    const child = spawnSync(process.execPath, [command], {
      cwd: uploadDir,
      env,
      encoding: "utf8",
      timeout: 5000,
    });
    assert.equal(child.status, 1, child.stderr);
    assert.match(child.stderr, /JWT_SECRET is required/);
    assert.doesNotMatch(child.stdout, /listening/);
  });
});

test("S3 attacker origin receives no CORS permission on a known route", async (t) => {
  await withHttpApp(t, seeded(), async ({ request }) => {
    const headers = { Origin: "https://outside.example.test" };
    const result = await request("/auth/login", {
      method: "POST",
      headers,
      body: { email: demoEmails.exec, password: demoPassword },
    });
    assert.equal(result.status, 200);
    assert.equal(result.headers.get("access-control-allow-origin"), null);
    assert.equal(result.headers.get("access-control-allow-credentials"), null);
    const preflight = await request("/auth/me", {
      method: "OPTIONS",
      headers: {
        ...headers,
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "authorization",
      },
    });
    assert.equal(preflight.headers.get("access-control-allow-origin"), null);
  });
});

test("S4 protected auth rejects invalid JWTs and profiles expose only user fields", async (t) => {
  await withHttpApp(t, seeded(), async ({ request, config }) => {
    const response = await login(request);
    assert.equal(response.status, 200);
    const token = response.data.token;
    const { header, payload } = jwt.decode(token, { complete: true });
    assert.equal(header.alg, "HS256");
    assert.ok(payload.exp > payload.iat && payload.exp - payload.iat <= 86400);
    assert.equal(jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] }).sub, "U-EXEC");
    const [encodedHeader, , signature] = token.split(".");
    const claims = { sub: "U-EXEC", role: "Executive" };
    const edited = Buffer.from(JSON.stringify({ ...payload, sub: "U-STUDENT-A" })).toString(
      "base64url",
    );
    for (const invalid of [
      undefined,
      `${encodedHeader}.${edited}.${signature}`,
      jwt.sign(claims, `${config.jwtSecret}wrong`, { expiresIn: 60 }),
      jwt.sign(claims, config.jwtSecret, { expiresIn: -1 }),
      jwt.sign(claims, config.jwtSecret, { expiresIn: 60, algorithm: "HS384" }),
      jwt.sign(claims, config.jwtSecret),
      jwt.sign(claims, null, { algorithm: "none", expiresIn: 60 }),
      jwt.sign({ sub: "U-STUDENT-A", role: "Executive" }, config.jwtSecret, { expiresIn: 60 }),
    ]) {
      const rejected = await request("/auth/me", { token: invalid });
      assert.equal(rejected.status, 401);
      assert.equal(rejected.data.error.code, "UNAUTHENTICATED");
    }
    for (const email of Object.values(demoEmails)) {
      const session = await login(request, email);
      assert.equal(session.status, 200);
      const profile = await request("/auth/me", { token: session.data.token });
      assert.deepEqual(profile.data, { user: session.data.user });
      assert.deepEqual(Object.keys(profile.data.user).sort(), ["email", "id", "name", "role"]);
    }
  });
});
