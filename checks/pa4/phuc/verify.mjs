import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { demoData } from "../../../server/db/demo-data.mjs";
import { createPool } from "../../../server/src/db.mjs";
import { withCampaignTransaction } from "../../../server/src/services/campaign-state.mjs";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const server = join(repo, "server");
const client = join(repo, "client");
const evidence = process.env.PA4_EVIDENCE_DIR ? resolve(process.env.PA4_EVIDENCE_DIR) : null;
const loginPath = "/api/auth/login";
const email = "executive@example.test";
const password = "wad-hcmus2026";
const sessionKey = "clubflow.pa3.session";
const expiredText = "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.";

async function port() {
  const server = createServer().listen(0, "127.0.0.1");
  await once(server, "listening");
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  return port;
}

function child(args, { cwd = server, env = {} } = {}) {
  const process = spawn(globalThis.process.execPath, args, { cwd, env: { ...globalThis.process.env, ...env } });
  let output = "";
  process.stdout.on("data", (chunk) => { output += chunk; });
  process.stderr.on("data", (chunk) => { output += chunk; });
  const closed = once(process, "close");
  return {
    async check() {
      const [code] = await closed;
      assert.equal(code, 0, output);
      return output;
    },
    async ready(url) {
      const until = Date.now() + 10_000;
      while (Date.now() < until && process.exitCode === null) {
        try {
          return await fetch(url, { signal: AbortSignal.timeout(400) });
        } catch {
          await delay(60);
        }
      }
      throw new Error(`Process did not respond. ${output}`);
    },
    async stop() {
      if (process.exitCode === null && process.signalCode === null) process.kill();
      await closed;
    },
  };
}

async function withProfile(callback) {
  assert.ok(process.env.DATABASE_URL, "Set DATABASE_URL to a dedicated local review database.");
  const schema = `pa4_check_${randomBytes(10).toString("hex")}`;
  const uploadDir = await mkdtemp(join(tmpdir(), "clubflow-pa4-review-"));
  const admin = createPool({ databaseUrl: process.env.DATABASE_URL });
  await admin.query(`CREATE SCHEMA ${schema}`);
  const url = new URL(process.env.DATABASE_URL);
  url.searchParams.set("options", `-c search_path=${schema}`);
  const db = createPool({ databaseUrl: url.href });
  const apiPort = await port();
  const base = `http://127.0.0.1:${apiPort}`;
  const env = {
    DATABASE_URL: url.href, UPLOAD_DIR: uploadDir, JWT_SECRET: randomBytes(32).toString("hex"),
    PORT: String(apiPort), APP_TODAY: "2026-10-16", DEMO_ADVANCE_ENABLED: "true",
  };
  let backend;
  try {
    return await callback({ base, db, uploadDir,
      seed: (firstRun = false) => child(["db/seed.mjs", ...(firstRun ? ["--first-run"] : [])], { env }).check(),
      async start({ rotate = false, expected = 200, demo = true } = {}) {
        await backend?.stop();
        if (rotate) env.JWT_SECRET = randomBytes(32).toString("hex");
        env.DEMO_ADVANCE_ENABLED = String(demo);
        backend = child(["src/index.mjs"], { env });
        const t0 = performance.now();
        const response = await backend.ready(`${base}/api/campaign/public`);
        assert.equal(response.status, expected);
        await response.text();
        return Math.round(performance.now() - t0);
      },
    });
  } finally {
    await backend?.stop();
    await db.end();
    await admin.query(`DROP SCHEMA ${schema} CASCADE`);
    await admin.end();
    await rm(uploadDir, { recursive: true, force: true });
  }
}

async function runtimeChecks() {
  const fixture = demoData();
  assert.deepEqual(fixture.applications.map(({ id, applicantId, positionId, screeningStatus }) =>
    [id, applicantId, positionId, screeningStatus]), [
    ["A01", "U-STUDENT-A", "content", "Pending"], ["A02", "U-STUDENT-A", "communications", "Pending"],
    ["A03", "U-STUDENT-B", "content", "Pending"],
  ]);
  assert.equal(fixture.nextApplicationNumber, 4);
  assert.equal(demoData("first-run").nextApplicationNumber, 1);
  assert.equal(fixture.applications[0].internalNote, "Executive only: review Student A's writing sample.");
  assert.equal((await readFile(fixture.cv.source)).subarray(0, 5).toString(), "%PDF-");
  const report = await withProfile(async ({ db, base, seed, start }) => {
    const { rows: [{ server_version: postgres }] } = await db.query("SHOW server_version");
    assert.equal((await db.query("SELECT tablename FROM pg_tables WHERE schemaname = current_schema()")).rowCount, 0);
    const read = async () => ({
      users: (await db.query("SELECT id, role, password_hash FROM users ORDER BY id")).rows,
      campaign: (await db.query("SELECT * FROM campaign_state")).rows,
      positions: (await db.query("SELECT * FROM campaign_positions ORDER BY id")).rows,
      migrations: (await db.query("SELECT * FROM schema_migrations ORDER BY name")).rows,
      profile: (await db.query("SELECT * FROM seed_profiles ORDER BY component")).rows,
    });
    const firstSeed = (await seed()).trim();
    const before = await read();
    const secondSeed = (await seed()).trim();
    assert.deepEqual(await read(), before);
    const ready = await start();
    async function request(path, options = {}, token) {
      const response = await fetch(`${base}/api${path}`, {
        ...options, headers: { "Content-Type": "application/json", ...(token && { Authorization: `Bearer ${token}` }) },
      });
      return { status: response.status, data: await response.json() };
    }
    const signed = await request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) });
    assert.equal(signed.status, 200);
    const token = signed.data.token;
    assert.equal((await request("/campaign/draft", { method: "PUT", body: JSON.stringify({ ...fixture.campaign, title: "Persisted publication" }) }, token)).status, 200);
    assert.equal((await request("/campaign/publish", { method: "POST" }, token)).status, 200);
    assert.equal((await request("/campaign/draft", { method: "PUT", body: JSON.stringify({ ...fixture.campaign, title: "Persisted working copy" }) }, token)).status, 200);
    assert.equal((await request("/demo/advance", { method: "POST" }, token)).status, 200);
    const state = await request("/campaign", {}, token);
    assert.equal(state.data.phase, "Closed");
    const restart = await start();
    assert.deepEqual(await request("/campaign", {}, token), state);
    assert.deepEqual(await request("/campaign/public"), { status: 200, data: { campaign: state.data.published } });
    const held = Promise.withResolvers();
    const release = Promise.withResolvers();
    const fixtureConfirmation = withCampaignTransaction(db, async (connection, campaign) => {
      await connection.query("UPDATE campaign_state SET schedule_confirmed = true WHERE id = $1", [campaign.id]);
      held.resolve(connection.processID);
      await release.promise;
    });
    const blocker = await held.promise;
    const pending = request("/campaign/publish", { method: "POST" }, token);
    try {
      let queued = false;
      for (let attempts = 0; !queued && attempts < 100; attempts++) {
        const { rows: [{ waiting }] } = await db.query(`SELECT EXISTS (
          SELECT 1 FROM pg_stat_activity WHERE $1 = ANY(pg_blocking_pids(pid)) AND query LIKE '%FOR UPDATE%'
        ) AS waiting`, [blocker]);
        queued = waiting;
        if (!queued) await delay(20);
      }
      assert.ok(queued, "Publication did not wait for the shared campaign row lock.");
    } finally {
      release.resolve();
      await fixtureConfirmation;
    }
    const blocked = await pending;
    assert.equal(blocked.status, 409);
    assert.equal(blocked.data.error.code, "SCHEDULE_LOCKED");
    const afterLock = await request("/campaign", {}, token);
    assert.deepEqual(afterLock.data.draft, state.data.draft);
    assert.deepEqual(afterLock.data.published, state.data.published);
    return { postgres, firstSeed, secondSeed, users: before.users.length, positions: before.positions.length,
      stableSeedRowsAndHashes: true, readyMs: ready, restartMs: restart,
      persisted: { published: state.data.published.title, draft: state.data.draft.title, now: state.data.now, phase: state.data.phase },
      lockProbe: { fixtureConfirmation: true, publicationWaited: true, subsequentStatus: blocked.status, code: blocked.data.error.code } };
  });
  await withProfile(async ({ db, seed, start }) => {
    await seed(true);
    await start({ expected: 404 });
    assert.equal((await db.query("SELECT * FROM campaign_positions")).rowCount, 0);
    report.firstRun = { campaign: 404, emptyPositions: true };
  });
  report.isolatedChecker = {};
  for (const filename of ["01-auth.md", "02-campaigns.md"]) {
    await withProfile(async ({ base, seed, start, uploadDir }) => {
      await seed();
      await start();
      const output = join(uploadDir, "report.json");
      await child(["tools/contract-check.mjs", "--base", base, "--repo", ".", "--only", filename, "--json", output], { cwd: repo }).check();
      const json = JSON.parse(await readFile(output, "utf8"));
      for (const example of json.examples) {
        example.notes = example.notes.map((note) => note.startsWith("$.token:") ? "$.token: runtime JWT differs from illustrative example (value removed)." : note);
      }
      if (evidence) await writeFile(join(evidence, `contract-${filename.replace(".md", "")}.json`), `${JSON.stringify(json, null, 2)}\n`);
      report.isolatedChecker[filename] = { exit: 0 };
    });
  }
  return report;
}

async function browserChecks() {
  const require = createRequire(import.meta.url);
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE ?? "playwright");
  assert.ok(process.env.CHROMIUM_EXECUTABLE, "Set CHROMIUM_EXECUTABLE to a local Chromium or Chrome binary.");
  return withProfile(async ({ base, db, seed, start }) => {
    await seed();
    await start();
    const clientPort = await port();
    const web = `http://127.0.0.1:${clientPort}`;
    const vite = child(["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1", "--port", String(clientPort), "--strictPort"],
      { cwd: client, env: { CLUBFLOW_API_TARGET: base } });
    let browser;
    try {
      assert.equal((await vite.ready(web)).status, 200);
      browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE, headless: true });
      const context = await browser.newContext();
      await context.route(/^https?:\/\//, (route) => new URL(route.request().url()).origin === web ? route.continue() : route.abort());
      const page = await context.newPage();
      page.setDefaultTimeout(6000);
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      const results = [];
      const capture = (name, details = {}) => results.push({ name, location: page.url().replace(web, ""), ...details });
      const path = "/executive/campaign?from=pa4#main";
      const heading = (name) => page.getByRole("heading", { level: 1, name }).waitFor();
      const editor = () => heading("Quản lý chiến dịch tuyển dụng");
      const readToken = () => page.evaluate((key) => sessionStorage.getItem(key), sessionKey);
      async function signIn({ address = email, secret = password, expected = 200 } = {}) {
        await page.getByLabel("Email").fill(address);
        await page.getByLabel("Mật khẩu").fill(secret);
        const response = page.waitForResponse((response) => response.url().endsWith(loginPath));
        await page.getByRole("main").getByRole("button", { name: "Đăng nhập", exact: true }).click();
        assert.equal((await response).status(), expected);
      }
      async function assertExpired() {
        await heading("Đăng nhập");
        await page.getByText(expiredText, { exact: true }).waitFor();
        assert.equal(await readToken(), null);
        assert.equal(new URL(page.url()).pathname, "/login");
      }
      await page.addInitScript(() => {
        const nativeFetch = window.fetch;
        window.fetch = (url, options) => {
          if (window.holdCampaignResponse && url === "/api/campaign") {
            window.holdCampaignResponse = false;
            // Keep the selected request in flight even when React unmounts the route.
            const headers = new Headers(options.headers);
            headers.set("X-PA4-Hold-Response", "yes");
            return nativeFetch(url, { ...options, headers, signal: undefined }).then((response) => {
              window.receivedOldCampaignStatus = response.status;
              return response;
            });
          }
          return nativeFetch(url, options);
        };
      });

      await page.goto(`${web}${path}`);
      await heading("Đăng nhập");
      await signIn({ secret: "wrong-demo-password", expected: 401 });
      await page.getByRole("alert").getByText("Check the email and password.").waitFor();
      assert.equal(await readToken(), null);
      assert.equal(await page.getByText(expiredText).count(), 0);
      capture("wrong credentials", { status: 401, message: "Check the email and password." });
      await signIn();
      await page.waitForURL(`${web}${path}`);
      await editor();
      capture("safe deep-link restoration", { status: 200 });

      await start({ rotate: true });
      const restore401 = page.waitForResponse((response) => response.url().endsWith("/api/auth/me") && response.status() === 401);
      await page.reload();
      assert.equal((await restore401).status(), 401);
      await assertExpired();
      capture("secret rotation and reload", { route: "/api/auth/me", status: 401, message: expiredText });
      const ax = await page.context().newCDPSession(page);
      const { nodes } = await ax.send("Accessibility.getFullAXTree");
      const nodeWith = (role, name) => nodes.some((node) => !node.ignored && node.role?.value === role && node.name?.value === name);
      for (const [role, name] of [["heading", "Đăng nhập"], ["textbox", "Email"], ["textbox", "Mật khẩu"], ["button", "Đăng nhập"]]) {
        assert.ok(nodeWith(role, name), `Missing accessible ${role} ${name}`);
      }
      for (const width of [360, 768, 1280]) {
        await page.setViewportSize({ width, height: 900 });
        const layout = await page.evaluate(() => ({ width: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
          shortestControlHeight: Math.min(...Array.from(document.querySelectorAll("main button, main input"), (control) => control.getBoundingClientRect().height)) }));
        assert.equal(layout.width, layout.scrollWidth);
        assert.ok(layout.shortestControlHeight >= 44);
        capture("expired sign-in layout and accessibility", { ...layout, accessibilityLabels: ["Email", "Mật khẩu", "Đăng nhập"] });
        if (evidence && width === 360) await page.screenshot({ path: join(evidence, "expired-login-360.png"), fullPage: true });
      }
      await signIn();
      await page.waitForURL(`${web}${path}`);
      await editor();

      await page.getByRole("link", { name: "Trang của tôi" }).click();
      await heading("Điều hành tuyển dụng");
      await start({ rotate: true });
      const navigation401 = page.waitForResponse((response) => response.url().endsWith("/api/campaign") && response.status() === 401);
      await page.getByRole("link", { name: "Chiến dịch tuyển dụng", exact: true }).click();
      assert.equal((await navigation401).status(), 401);
      await assertExpired();
      capture("secret rotation and protected client navigation", { route: "/api/campaign", status: 401, message: expiredText });
      await signIn();
      await editor();

      await page.getByRole("link", { name: "Trang của tôi" }).click();
      await start({ rotate: true });
      const delayedResponse = Promise.withResolvers();
      const releaseResponse = Promise.withResolvers();
      const hold = async (route) => {
        if (route.request().headers()["x-pa4-hold-response"] !== "yes") return route.continue();
        const response = await route.fetch();
        delayedResponse.resolve(response.status());
        await releaseResponse.promise;
        await route.fulfill({ response });
      };
      await page.route("**/api/campaign", hold);
      await page.evaluate(() => { window.holdCampaignResponse = true; });
      await page.getByRole("link", { name: "Chiến dịch tuyển dụng", exact: true }).click();
      try {
        const oldStatus = await Promise.race([delayedResponse.promise, delay(6000).then(() => null)]);
        assert.equal(oldStatus, 401);
        await page.getByRole("button", { name: "Đăng xuất" }).click();
        await page.getByRole("link", { name: "Đăng nhập" }).first().click();
        await signIn();
        await heading("Điều hành tuyển dụng");
        const newToken = await readToken();
        assert.ok(newToken);
        releaseResponse.resolve();
        await page.waitForFunction(() => window.receivedOldCampaignStatus === 401);
        await page.getByRole("link", { name: "Chiến dịch tuyển dụng", exact: true }).click();
        await editor();
        assert.ok(await readToken() === newToken, "Late old response changed the new session.");
        capture("delayed real 401 from an old session", { oldStatus, newSessionPreserved: true });
      } finally {
        releaseResponse.resolve();
        await page.unroute("**/api/campaign", hold);
      }

      const restoredToken = await readToken();
      await db.query("ALTER TABLE users RENAME TO users_fault");
      try {
        const failedMe = page.waitForResponse((response) => response.url().endsWith("/api/auth/me") && response.status() === 500);
        await page.reload();
        assert.equal((await failedMe).status(), 500);
        await page.getByText("The server could not complete the request.").waitFor();
        assert.ok(await readToken() === restoredToken, "HTTP 500 cleared the session.");
        capture("Express 500 during restore", { status: 500, message: "The server could not complete the request.", sessionPreserved: true });
      } finally {
        await db.query("ALTER TABLE users_fault RENAME TO users");
      }
      await page.getByRole("button", { name: "Thử lại" }).click();
      await editor();
      await page.getByRole("link", { name: "Trang của tôi" }).click();
      const disconnect = (route) => route.abort("internetdisconnected");
      await page.route("**/api/campaign", disconnect);
      await page.getByRole("link", { name: "Chiến dịch tuyển dụng", exact: true }).click();
      const network = "Không kết nối được với máy chủ. Hãy thử lại.";
      await page.getByText(network).waitFor();
      assert.ok(await readToken() === restoredToken, "Network failure cleared the session.");
      capture("network failure during protected navigation", { message: network, sessionPreserved: true });
      await page.unroute("**/api/campaign", disconnect);
      await page.getByRole("button", { name: "Thử lại" }).click();
      await editor();
      await page.goBack();
      await heading("Điều hành tuyển dụng");
      capture("Back after protected navigation and recovery", { outcome: "Executive home" });

      await page.getByRole("link", { name: "Chiến dịch tuyển dụng", exact: true }).click();
      await editor();
      const title = page.locator('input[name="title"]');
      await title.fill("SAB Chromium Publication");
      await page.getByRole("button", { name: "Lưu bản nháp" }).click();
      await page.getByText("Đã lưu bản nháp.").waitFor();
      await page.getByRole("button", { name: "Xem trước chiến dịch" }).click();
      await heading("SAB Chromium Publication");
      const visitor = await context.newPage();
      await visitor.goto(`${web}/campaign`);
      await visitor.getByRole("heading", { name: "SAB Recruitment 2026", exact: true }).waitFor();
      await page.getByRole("button", { name: "Quay lại chỉnh sửa" }).click();
      await page.getByRole("button", { name: "Công bố chiến dịch" }).click();
      await page.getByText("Đã công bố chiến dịch.").waitFor();
      await visitor.reload();
      await visitor.getByRole("heading", { name: "SAB Chromium Publication", exact: true }).waitFor();
      await visitor.close();
      capture("C1–C3 save, private preview and public publication", { publicTitle: "SAB Chromium Publication" });

      await start({ demo: false });
      await page.reload();
      await editor();
      const advance = page.getByRole("button", { name: "Chuyển tới sau ngày đóng hồ sơ" });
      assert.equal(await advance.count(), 0);
      await title.fill("SAB Publication with advance disabled");
      await page.getByRole("button", { name: "Công bố chiến dịch" }).click();
      await page.getByText("Đã công bố chiến dịch.").waitFor();
      await page.waitForLoadState("networkidle");
      assert.equal(await advance.count(), 0);
      capture("campaign publication respects disabled demo advance", { canAdvance: false });

      await page.getByRole("button", { name: "Đăng xuất" }).click();
      await page.goto(`${web}/login`);
      await page.evaluate(() => history.replaceState({ ...history.state, usr: { returnTo: "//outside.example.test/" } }, ""));
      await page.reload();
      await signIn({ address: "student-b@example.test" });
      await heading("Ứng viên");
      assert.equal(page.url(), `${web}/applicant`);
      capture("external return destination rejected", { outcome: "Applicant home" });
      await page.goto(`${web}/executive/campaign`);
      await heading("Không có quyền truy cập");
      assert.ok(await readToken());
      capture("wrong role on an Executive direct route", { outcome: "Access denied with session preserved" });
      assert.deepEqual(errors, []);
      return { chromium: browser.version(), javascript: true, externalBrowserRequestsBlocked: true, results, uncaughtPageErrors: errors };
    } finally {
      await browser?.close();
      await vite.stop();
    }
  });
}

const mode = process.argv[2];
assert.ok(["runtime", "browser"].includes(mode), "Use verify.mjs runtime or verify.mjs browser.");
if (evidence) await mkdir(evidence, { recursive: true });
const report = { mode, node: process.version, result: "PASS", ...await (mode === "runtime" ? runtimeChecks() : browserChecks()) };
const json = `${JSON.stringify(report, null, 2)}\n`;
if (evidence) await writeFile(join(evidence, `${mode}.json`), json);
process.stdout.write(json);
