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

    const readPair = async () =>
      (
        await pool.query("SELECT * FROM applications WHERE id = ANY($1::text[]) ORDER BY id", [
          ["A01", "A02"],
        ])
      ).rows;
    const initial = await readPair();
    assert.equal(initial.length, 2);
    assert.deepEqual(
      initial.map((row) => [row.id, row.applicant_id, row.position_id, row.screening_status]),
      [
        ["A01", "U-STUDENT-A", "content", "Pending"],
        ["A02", "U-STUDENT-A", "communications", "Pending"],
      ],
    );
    assert.equal(initial[0].internal_note, "Executive only: review Student A's writing sample.");
    assert.equal(initial[1].internal_note, "");
    const a02Note = "R4: keep A02's Communications review separate.";
    const setup = await pool.query("UPDATE applications SET internal_note = $1 WHERE id = $2", [
      a02Note,
      "A02",
    ]);
    assert.equal(setup.rowCount, 1);
    const before = await readPair();
    assert.deepEqual(before[0], initial[0]);
    assert.deepEqual(before[1], { ...initial[1], internal_note: a02Note });
    t.diagnostic(
      "R4 readiness reached: Executive login 200 with token/role, campaign unlocked, distinct Pending A01/A02 owned by Student A, original seed notes verified, A02 fixture-only note set by ID, and both full rows snapshotted.",
    );

    const note = "R4: shortlist A01 after CV review.";
    const response = await request("/screening/A01", {
      method: "PATCH",
      token,
      body: { decision: "Shortlisted", internalNote: note },
    });
    t.diagnostic(
      `R4 target PATCH /api/screening/A01: HTTP ${response.status}, code ${response.data.error?.code}.`,
    );
    assert.equal(response.status, 200);
    assert.equal(response.data.application.id, "A01");
    assert.equal(response.data.application.screeningStatus, "Shortlisted");
    assert.equal(response.data.application.internalNote, note);

    const after = await readPair();
    assert.equal(after.length, 2);
    assert.deepEqual(after[0], {
      ...before[0],
      screening_status: "Shortlisted",
      internal_note: note,
    });
    assert.deepEqual(
      after[1],
      before[1],
      "A02 must retain every field, including its Pending status and distinctive note",
    );
  });
});

async function c7ScreeningReady(t, { pool, request }) {
  const executive = await login(request, demoEmails.exec);
  assert.equal(executive.status, 200);
  assert.equal(executive.data.user.role, "Executive");
  assert.equal(typeof executive.data.token, "string");
  assert.ok(executive.data.token);
  const { rows } = await pool.query(
    "SELECT id, applicant_id, position_id, screening_status, internal_note FROM applications ORDER BY id",
  );
  assert.deepEqual(rows, [
    {
      id: "A01",
      applicant_id: "U-STUDENT-A",
      position_id: "content",
      screening_status: "Pending",
      internal_note: "Executive only: review Student A's writing sample.",
    },
    {
      id: "A02",
      applicant_id: "U-STUDENT-A",
      position_id: "communications",
      screening_status: "Pending",
      internal_note: "",
    },
    {
      id: "A03",
      applicant_id: "U-STUDENT-B",
      position_id: "content",
      screening_status: "Pending",
      internal_note: "",
    },
  ]);
  t.diagnostic(
    "C7 fixture ready: production seed, Executive login 200/token/role, A01/A02/A03 ownership, positions, Pending statuses and notes verified.",
  );
  return executive.data.token;
}

async function c7ScreeningAuth(request, path) {
  const anonymous = await request(path);
  assert.equal(anonymous.status, 401);
  assert.equal(anonymous.data.error.code, "UNAUTHENTICATED");
  for (const email of [demoEmails.studentA, demoEmails.interviewer]) {
    const session = await login(request, email);
    assert.equal(session.status, 200);
    const refused = await request(path, { token: session.data.token });
    assert.equal(refused.status, 403);
    assert.equal(refused.data.error.code, "FORBIDDEN");
  }
}

test("C7 screening list reads defaults, filters, pagination, campaign stats and invalid queries", async (t) => {
  await withHttpApp(t, screeningFixture, async (fixture) => {
    const { pool, request } = fixture;
    const token = await c7ScreeningReady(t, fixture);
    for (const [id, status] of [
      ["A01", "Shortlisted"],
      ["A03", "Rejected"],
    ]) {
      assert.equal(
        (await pool.query("UPDATE applications SET screening_status=$1 WHERE id=$2", [status, id]))
          .rowCount,
        1,
      );
    }
    t.diagnostic(
      "C7 list setup ready: A01 Shortlisted and A03 Rejected set by ID in this schema only.",
    );
    const response = await request("/screening", { token });
    t.diagnostic(
      "C7 target GET /api/screening: HTTP " +
        response.status +
        ", code " +
        response.data.error?.code +
        ".",
    );
    assert.equal(response.status, 200);
    const stats = { applications: 3, applicants: 2, pending: 1, shortlisted: 1, rejected: 1 };
    assert.deepEqual(
      response.data.applications.map(({ id }) => id),
      ["A03", "A02", "A01"],
    );
    assert.deepEqual(response.data.stats, stats);
    assert.equal(response.data.total, 3);
    assert.equal(response.data.page, 1);
    assert.equal(response.data.pageSize, 20);
    assert.equal(
      response.data.applications.find(({ id }) => id === "A01").internalNote,
      "Executive only: review Student A's writing sample.",
    );
    for (const [query, ids, total] of [
      ["q=STUDENT%20A&sort=id-asc&page=2&pageSize=1", ["A02"], 2],
      ["q=content&status=Shortlisted&sort=id-asc", ["A01"], 1],
      ["q=a03", ["A03"], 1],
      ["q=COMMUNICATIONS", ["A02"], 1],
      ["status=Rejected", ["A03"], 1],
      ["q=No%20matching%20student", [], 0],
      ["page=4&pageSize=1", [], 3],
      ["sort=id-asc", ["A01", "A02", "A03"], 3],
      ["sort=submitted-asc", ["A01", "A02", "A03"], 3],
      ["sort=submitted-desc", ["A03", "A02", "A01"], 3],
    ]) {
      const filtered = await request("/screening?" + query, { token });
      assert.equal(filtered.status, 200, query);
      assert.deepEqual(
        filtered.data.applications.map(({ id }) => id),
        ids,
        query,
      );
      assert.equal(filtered.data.total, total, query);
      assert.deepEqual(filtered.data.stats, stats, query);
      if (query.startsWith("q=STUDENT")) {
        assert.equal(filtered.data.page, 2);
        assert.equal(filtered.data.pageSize, 1);
      }
    }
    for (const [sort, names] of [
      ["name-asc", ["Nguyen Minh Student A", "Nguyen Minh Student A", "Nguyen Minh Student B"]],
      ["name-desc", ["Nguyen Minh Student B", "Nguyen Minh Student A", "Nguyen Minh Student A"]],
    ]) {
      const sorted = await request("/screening?sort=" + sort, { token });
      assert.equal(sorted.status, 200);
      assert.deepEqual(
        sorted.data.applications.map(({ student }) => student.name),
        names,
      );
    }
    for (const query of [
      "status=Accepted",
      "sort=unknown",
      "page=0",
      "page=-1",
      "page=1.5",
      "page=abc",
      "pageSize=0",
      "pageSize=101",
      "pageSize=1.5",
      "q=" + "x".repeat(121),
      "status=Pending&status=Rejected",
      "q=one&q=two",
      "page=1&page=2",
    ]) {
      const invalid = await request("/screening?" + query, { token });
      assert.equal(invalid.status, 400, query);
      assert.equal(invalid.data.error.code, "VALIDATION_ERROR", query);
      assert.ok(Object.keys(invalid.data.error.fields).length, query);
    }
    await c7ScreeningAuth(request, "/screening");
  });
});

function c7CsvRows(text) {
  return text
    .replace(/^\uFEFF/, "")
    .trimEnd()
    .split(/\r?\n/)
    .map((line) => {
      const cells = [];
      let cell = "",
        quoted = false;
      for (let i = 0; i < line.length; i++) {
        if (line[i] === '"') {
          if (quoted && line[i + 1] === '"') {
            cell += '"';
            i++;
          } else quoted = !quoted;
        } else if (line[i] === "," && !quoted) {
          cells.push(cell);
          cell = "";
        } else cell += line[i];
      }
      assert.equal(quoted, false, "CSV quotes must be balanced");
      cells.push(cell);
      return cells;
    });
}

test("C7 screening CSV exports all filtered matches in order with safe quoting and no notes or CV", async (t) => {
  await withHttpApp(t, screeningFixture, async (fixture) => {
    const { pool, request } = fixture;
    const token = await c7ScreeningReady(t, fixture);
    const name = 'Student A, "Editorial"';
    assert.equal(
      (
        await pool.query(
          "UPDATE applications SET student_name=$1, screening_status=$2 WHERE id=$3",
          [name, "Rejected", "A01"],
        )
      ).rowCount,
      1,
    );
    assert.equal(
      (
        await pool.query("UPDATE applications SET screening_status=$1 WHERE id=$2", [
          "Rejected",
          "A03",
        ])
      ).rowCount,
      1,
    );
    t.diagnostic(
      "C7 CSV setup ready: A01 quoted/comma name and A01/A03 Rejected set by ID in this schema only.",
    );
    const path =
      "/screening/export?status=Rejected&q=content&sort=submitted-desc&page=2&pageSize=1";
    const response = await request(path, { token });
    t.diagnostic(
      "C7 target GET /api/screening/export: HTTP " +
        response.status +
        ", code " +
        response.data.error?.code +
        ".",
    );
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type"), /^text\/csv;\s*charset=utf-8$/i);
    assert.match(response.headers.get("content-disposition"), /^attachment;\s*filename(?:\*|=)/i);
    assert.equal(typeof response.data, "string");
    assert.deepEqual(c7CsvRows(response.data), [
      ["Application ID", "Applicant", "Position", "Submitted At", "Screening Status"],
      ["A03", "Nguyen Minh Student B", "Content", "2026-10-15T09:40:00+07:00", "Rejected"],
      ["A01", name, "Content", "2026-10-15T09:00:00+07:00", "Rejected"],
    ]);
    assert.ok(response.data.includes('"Student A, ""Editorial"""'));
    const empty = await request("/screening/export?q=No%20matching%20student", { token });
    assert.equal(empty.status, 200);
    assert.deepEqual(c7CsvRows(empty.data), [
      ["Application ID", "Applicant", "Position", "Submitted At", "Screening Status"],
    ]);
    for (const privateText of [
      "Executive only:",
      "internalNote",
      "demo-cv.pdf",
      "application/pdf",
    ]) {
      assert.equal(response.data.includes(privateText), false);
    }
    for (const query of [
      "status=Accepted",
      "sort=unknown",
      "q=" + "x".repeat(121),
      "status=Pending&status=Rejected",
    ]) {
      const invalid = await request("/screening/export?" + query, { token });
      assert.equal(invalid.status, 400);
      assert.equal(invalid.data.error.code, "VALIDATION_ERROR");
    }
    await c7ScreeningAuth(request, "/screening/export");
  });
});
