import assert from "node:assert/strict";
import { test } from "node:test";
import { seed } from "../db/seed.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

async function screeningFixture({ pool, config }) {
  await seed(pool, config, { components: domainSeedComponents });
  return { routerFactories: domainRouterFactories, campaignHooks };
}

test("R4 updating A01 leaves A02 and its note unchanged", async (t) => {
  await withHttpApp(t, screeningFixture, async ({ request, pool }) => {
    const executive = await login(request, demoEmails.exec);
    assert.equal(executive.status, 200);
    assert.equal(executive.data.user.role, "Executive");
    assert.equal(typeof executive.data.token, "string");
    assert.ok(executive.data.token.length > 0);
    const token = executive.data.token;
    const campaign = await request("/campaign", { token });
    assert.equal(campaign.status, 200);
    assert.equal(campaign.data.locked, false);

    const readPair = async () => (await pool.query(
      "SELECT * FROM applications WHERE id = ANY($1::text[]) ORDER BY id", [["A01", "A02"]],
    )).rows;
    const initial = await readPair();
    assert.equal(initial.length, 2);
    assert.deepEqual(initial.map((row) => [row.id, row.applicant_id, row.position_id, row.screening_status]), [
      ["A01", "U-STUDENT-A", "content", "Pending"],
      ["A02", "U-STUDENT-A", "communications", "Pending"],
    ]);
    assert.equal(initial[0].internal_note, "Executive only: review Student A's writing sample.");
    assert.equal(initial[1].internal_note, "");
    const a02Note = "R4: keep A02's Communications review separate.";
    const setup = await pool.query("UPDATE applications SET internal_note = $1 WHERE id = $2", [a02Note, "A02"]);
    assert.equal(setup.rowCount, 1);
    const before = await readPair();
    assert.deepEqual(before[0], initial[0]);
    assert.deepEqual(before[1], { ...initial[1], internal_note: a02Note });
    t.diagnostic("R4 readiness reached: Executive login 200 with token/role, campaign unlocked, distinct Pending A01/A02 owned by Student A, original seed notes verified, A02 fixture-only note set by ID, and both full rows snapshotted.");

    const note = "R4: shortlist A01 after CV review.";
    const response = await request("/screening/A01", {
      method: "PATCH", token, body: { decision: "Shortlisted", internalNote: note },
    });
    t.diagnostic(`R4 target PATCH /api/screening/A01: HTTP ${response.status}, code ${response.data.error?.code}.`);
    assert.equal(response.status, 200);
    assert.equal(response.data.application.id, "A01");
    assert.equal(response.data.application.screeningStatus, "Shortlisted");
    assert.equal(response.data.application.internalNote, note);

    const after = await readPair();
    assert.equal(after.length, 2);
    assert.deepEqual(after[0], { ...before[0], screening_status: "Shortlisted", internal_note: note });
    assert.deepEqual(after[1], before[1], "A02 must retain every field, including its Pending status and distinctive note");
  });
});
