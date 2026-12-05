import assert from "node:assert/strict";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { startHttpApp, withHttpApp } from "./helpers/app.mjs";
import { demoEmails, seeded, signedIn } from "./helpers/fixtures.mjs";

const { campaign } = JSON.parse(
  await readFile(new URL("../../mock/data/campaign.json", import.meta.url), "utf8"),
);
const save = (request, token, body) => request("/campaign/draft", { token, method: "PUT", body });
const publish = (request, token) => request("/campaign/publish", { token, method: "POST" });
const advance = (request, token) => request("/demo/advance", { token, method: "POST" });

test("R1 a first saved draft is private until a valid publication", async (t) => {
  await withHttpApp(t, seeded({ profile: "first-run" }), async ({ request }) => {
    const token = await signedIn(request);
    const missing = await request("/campaign/public");
    assert.equal(missing.status, 404);
    assert.equal(missing.data.error.code, "CAMPAIGN_NOT_PUBLISHED");
    const blank = await request("/campaign", { token });
    assert.equal(blank.status, 200);
    assert.equal(blank.data.phase, "NotPublished");
    assert.equal(blank.data.draft, null);
    assert.equal((await publish(request, token)).data.error.code, "NO_DRAFT");
    const working = await save(request, token, campaign);
    assert.equal(working.status, 200);
    assert.deepEqual(working.data.draft, { ...campaign, status: "Draft" });
    assert.deepEqual((await request("/campaign", { token })).data.draft, working.data.draft);
    assert.equal((await request("/campaign/public")).status, 404);
    const live = await publish(request, token);
    assert.equal(live.status, 200);
    assert.deepEqual(live.data, {
      campaign: { ...campaign, status: "Published", acceptingApplications: true },
    });
    assert.deepEqual((await request("/campaign/public")).data, live.data);
    assert.equal((await request("/campaign", { token })).data.draft, null);
  });
});

test("R1 invalid required fields, dates and quotas preserve a draft and public snapshot", async (t) => {
  await withHttpApp(t, seeded(), async ({ request }) => {
    const token = await signedIn(request);
    const initial = await request("/campaign/public");
    assert.equal(initial.status, 200);
    const badDate = { ...campaign, title: "Private revision", closesOn: "2026-11-05" };
    const working = await save(request, token, badDate);
    assert.equal(working.status, 200);
    const refused = await publish(request, token);
    assert.equal(refused.status, 400);
    assert.deepEqual(refused.data.error.fields, {
      closesOn: "Close applications before the interview date.",
    });
    const invalid = structuredClone(campaign);
    invalid.title = " ";
    invalid.opensOn = "2026-02-30";
    invalid.departments[0].positions[1].quota = 0;
    const rejectedSave = await save(request, token, invalid);
    assert.equal(rejectedSave.status, 400);
    assert.deepEqual(Object.keys(rejectedSave.data.error.fields).sort(), [
      "departments.0.positions.1.quota",
      "opensOn",
      "title",
    ]);
    assert.deepEqual((await request("/campaign", { token })).data.draft, working.data.draft);
    assert.deepEqual((await request("/campaign/public")).data, initial.data);
  });
});

test("R1 publication preserves referenced positions and refuses invalidated submissions", async (t) => {
  const campaignHooks = {
    async listSubmissions(db) {
      const { rows } = await db.query(
        'SELECT position_id AS "positionId", submitted_at AS "submittedAt" FROM fixture_submissions',
      );
      return rows;
    },
    async afterPublish(db, { positionIds }) {
      await db.query("INSERT INTO fixture_publications (positions) VALUES ($1)", [positionIds]);
      if (positionIds.includes("force-rollback"))
        throw new Error("Fixture failed after publishing.");
    },
  };
  await withHttpApp(t, seeded({ campaignHooks }), async ({ request, pool }) => {
    const token = await signedIn(request);
    assert.equal((await request("/campaign/public")).status, 200);
    // Test-only schema exercises the same FK and hook protocol the application domain will consume.
    await pool.query(`CREATE TABLE fixture_submissions (
      id text PRIMARY KEY, campaign_id text, position_id text, submitted_at text,
      FOREIGN KEY (campaign_id, position_id) REFERENCES campaign_positions(campaign_id, id)
    ); CREATE TABLE fixture_publications (positions text[] NOT NULL);`);
    const refs = [
      ["A01", "content", "2026-10-15T09:00:00+07:00"],
      ["A02", "communications", "2026-10-15T09:20:00+07:00"],
      ["A03", "content", "2026-10-15T09:40:00+07:00"],
    ];
    for (const [id, position, at] of refs) {
      await pool.query("INSERT INTO fixture_submissions VALUES ($1,$2,$3,$4)", [
        id,
        campaign.id,
        position,
        at,
      ]);
    }
    const moved = structuredClone(campaign);
    moved.departments[1].positions.push(moved.departments[0].positions.shift());
    const removed = structuredClone(campaign);
    removed.departments[0].positions.shift();
    for (const draft of [moved, removed, { ...campaign, opensOn: "2026-10-16" }]) {
      const working = await save(request, token, draft);
      assert.equal(working.status, 200);
      const denied = await publish(request, token);
      assert.equal(denied.status, 409);
      assert.equal(denied.data.error.code, "CAMPAIGN_IN_USE");
      assert.deepEqual((await request("/campaign", { token })).data.draft, working.data.draft);
      assert.deepEqual((await request("/campaign/public")).data.campaign, {
        ...campaign,
        status: "Published",
        acceptingApplications: true,
      });
    }
    const rollback = structuredClone(campaign);
    rollback.departments[0].positions.push({
      ...rollback.departments[0].positions[0],
      id: "force-rollback",
    });
    assert.equal((await save(request, token, rollback)).status, 200);
    assert.equal((await publish(request, token)).status, 500);
    assert.equal((await pool.query("SELECT * FROM fixture_publications")).rowCount, 0);
    assert.equal(
      (await pool.query("SELECT * FROM campaign_positions WHERE id = 'force-rollback'")).rowCount,
      0,
    );
    assert.deepEqual((await request("/campaign", { token })).data.draft, {
      ...rollback,
      status: "Draft",
    });
    const revision = { ...campaign, title: "Updated campaign" };
    assert.equal((await save(request, token, revision)).status, 200);
    const result = await publish(request, token);
    assert.equal(result.status, 200);
    assert.equal(result.data.campaign.title, revision.title);
    assert.deepEqual(
      (
        await pool.query(
          "SELECT id, position_id, submitted_at FROM fixture_submissions ORDER BY id",
        )
      ).rows.map(({ id, position_id, submitted_at }) => [id, position_id, submitted_at]),
      refs,
    );
    assert.deepEqual(
      (await pool.query("SELECT positions FROM fixture_publications")).rows[0].positions,
      ["content", "communications", "events"],
    );
  });
});

test("R1 demo clock and drafts persist, and confirmation locks writes but allows progression", async (t) => {
  await withHttpApp(t, seeded(), async ({ request, pool, config }) => {
    const token = await signedIn(request);
    assert.equal((await save(request, token, campaign)).status, 200);
    const closed = await advance(request, token);
    assert.deepEqual(closed.data, {
      phase: "Closed",
      now: "2026-10-31T00:00:00+07:00",
      canAdvance: false,
    });
    assert.equal((await advance(request, token)).data.error.code, "DEMO_PHASE_BLOCKED");
    assert.equal((await request("/campaign/public")).data.campaign.acceptingApplications, false);
    assert.equal((await save(request, token, { ...campaign, closesOn: "2026-10-31" })).status, 200);
    assert.equal((await publish(request, token)).data.error.code, "CAMPAIGN_IN_USE");
    const restarted = await startHttpApp(t, {
      pool,
      config: { ...config, appToday: "2026-10-15" },
    });
    assert.equal((await restarted.request("/campaign", { token })).data.now, closed.data.now);
    assert.equal(
      (await restarted.request("/campaign", { token })).data.draft.closesOn,
      "2026-10-31",
    );
    // Simulate a successful confirmation by the scheduling owner, without adding a fake HTTP route.
    await pool.query("UPDATE campaign_state SET schedule_confirmed = true");
    assert.equal((await save(request, token, campaign)).data.error.code, "SCHEDULE_LOCKED");
    assert.equal((await publish(request, token)).data.error.code, "SCHEDULE_LOCKED");
    assert.equal((await request("/campaign", { token })).data.locked, true);
    const disabled = await startHttpApp(t, {
      pool,
      config: { ...config, demoAdvanceEnabled: false },
    });
    assert.equal((await disabled.request("/campaign", { token })).data.canAdvance, false);
    assert.equal((await advance(disabled.request, token)).data.error.code, "DEMO_PHASE_BLOCKED");
    assert.deepEqual((await advance(request, token)).data, {
      phase: "PostInterview",
      now: "2026-11-06T00:00:00+07:00",
      canAdvance: false,
    });
  });
});

test("S4 only Executive can use protected campaign and demo routes", async (t) => {
  await withHttpApp(t, seeded(), async ({ request }) => {
    const exec = await signedIn(request);
    assert.equal((await request("/campaign", { token: exec })).status, 200);
    for (const [path, method, body] of [
      ["/campaign", "GET"],
      ["/campaign/draft", "PUT", campaign],
      ["/campaign/publish", "POST"],
      ["/demo/advance", "POST"],
    ]) {
      assert.equal((await request(path, { method, body })).status, 401);
      for (const email of [demoEmails.studentA, demoEmails.studentB, demoEmails.interviewer]) {
        const token = await signedIn(request, email);
        const denied = await request(path, { method, body, token });
        assert.equal(denied.status, 403);
        assert.deepEqual(denied.data.error.fields, {});
        assert.equal(denied.data.error.code, "FORBIDDEN");
      }
    }
    const state = await request("/campaign", { token: exec });
    assert.equal(state.data.draft, null);
    assert.equal(state.data.phase, "Open");
  });
});
