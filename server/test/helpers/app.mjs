import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../../src/app.mjs";
import { readConfig } from "../../src/config.mjs";
import { isolatedDatabase } from "./database.mjs";

export async function startHttpApp(t, options) {
  const http = createApp(options).listen(0, "127.0.0.1");
  await once(http, "listening");
  t.after(
    () =>
      new Promise((resolve, reject) => http.close((error) => (error ? reject(error) : resolve()))),
  );
  const baseUrl = `http://127.0.0.1:${http.address().port}`;
  async function request(path, { method = "GET", token, body, headers = {} } = {}) {
    const response = await fetch(`${baseUrl}/api${path}`, {
      method,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { "Content-Type": "application/json" }),
        ...headers,
      },
      body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
    });
    const data = response.headers.get("content-type")?.includes("application/json")
      ? await response.json()
      : await response.text();
    return { status: response.status, headers: response.headers, data };
  }
  return { baseUrl, request };
}

export async function withHttpApp(t, fixture, callback) {
  const uploadDir = await mkdtemp(join(tmpdir(), "clubflow-test-"));
  t.after(() => rm(uploadDir, { recursive: true, force: true }));
  const config = readConfig({
    DATABASE_URL: process.env.TEST_DATABASE_URL ?? process.env.DATABASE_URL,
    JWT_SECRET: randomBytes(32).toString("hex"),
    UPLOAD_DIR: uploadDir,
  });
  const pool = await isolatedDatabase(t, config);
  const options = await fixture({ pool, config, uploadDir });
  const http = await startHttpApp(t, { pool, config, ...options });
  return callback({ pool, config, uploadDir, ...http });
}
