import assert from "node:assert/strict";
import { test } from "node:test";
import { seed } from "../db/seed.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { startHttpApp, withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

function setupFixture(profile = "standard") {
  return async ({ pool, config }) => {
    await seed(pool, config, { profile, components: domainSeedComponents });
    return { routerFactories: domainRouterFactories, campaignHooks };
  };
}

async function tokenFor(request, email) {
  const response = await login(request, email);
  assert.equal(response.status, 200, `Login for ${email} must succeed`);
  assert.equal(typeof response.data.token, "string");
  return response.data.token;
}

async function setupDbSnapshot(pool) {
  const [setups, rooms, interviewers, positions, windows, campaign] = await Promise.all([
    pool.query(`SELECT campaign_id, to_char(interview_date, 'YYYY-MM-DD') AS interview_date,
      starts_at, ends_at, duration FROM interview_setups ORDER BY campaign_id`),
    pool.query(
      "SELECT campaign_id, room_id FROM interview_setup_rooms ORDER BY campaign_id, room_id",
    ),
    pool.query(
      "SELECT campaign_id, interviewer_id FROM interview_setup_interviewers ORDER BY campaign_id, interviewer_id",
    ),
    pool.query(`SELECT campaign_id, interviewer_id, position_id FROM interview_setup_interviewer_positions
      ORDER BY campaign_id, interviewer_id, position_id`),
    pool.query(`SELECT campaign_id, interviewer_id, window_id FROM interview_setup_interviewer_windows
      ORDER BY campaign_id, interviewer_id, window_id`),
    pool.query(
      "SELECT to_char(interview_date, 'YYYY-MM-DD') AS interview_date FROM campaign_state WHERE id = 'sab-2026'",
    ),
  ]);
  return {
    setups: setups.rows,
    rooms: rooms.rows,
    interviewers: interviewers.rows,
    positions: positions.rows,
    windows: windows.rows,
    campaignInterviewDate: campaign.rows[0]?.interview_date,
  };
}

const validUpdatedSetup = {
  date: "2026-11-08",
  startsAt: "09:00",
  endsAt: "11:00",
  duration: 30,
  interviewers: [
    { id: "U-CONTENT", positionIds: ["content"], availabilityIds: ["morning", "afternoon"] },
  ],
  roomIds: ["R201"],
};

test("R5 interview setup persists window, duration, qualifications, and rooms and syncs interview date", async (t) => {
  await withHttpApp(t, setupFixture("standard"), async ({ request, pool, config }) => {
    const exec = await tokenFor(request, demoEmails.exec);

    const initial = await request("/interview-setup", { token: exec });
    t.diagnostic(
      `R5 GET /interview-setup: HTTP ${initial.status}, code ${initial.data.error?.code}`,
    );
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.data.setup, {
      date: "2026-11-05",
      startsAt: "09:00",
      endsAt: "11:00",
      duration: 20,
      interviewers: [
        { id: "U-CONTENT", positionIds: ["content", "events"], availabilityIds: ["morning"] },
        { id: "U-COMMS", positionIds: ["communications"], availabilityIds: ["morning"] },
      ],
      roomIds: ["R201", "R202"],
    });
    assert.deepEqual(initial.data.catalog, {
      windows: [
        { id: "morning", startsAt: "09:00", endsAt: "11:00" },
        { id: "afternoon", startsAt: "13:00", endsAt: "15:00" },
      ],
      rooms: [
        { id: "R201", name: "Room 201", availabilityIds: ["morning", "afternoon"] },
        { id: "R202", name: "Room 202", availabilityIds: ["morning"] },
      ],
      interviewers: [
        { id: "U-CONTENT", name: "Trần Bảo Ngọc" },
        { id: "U-COMMS", name: "Phạm Đức Tùng" },
      ],
    });

    const updated = await request("/interview-setup", {
      method: "PUT",
      token: exec,
      body: validUpdatedSetup,
    });
    assert.equal(updated.status, 200);
    assert.deepEqual(updated.data.setup, validUpdatedSetup);
    assert.deepEqual(updated.data.catalog, initial.data.catalog);

    const savedSnapshot = await setupDbSnapshot(pool);
    assert.deepEqual(savedSnapshot.setups, [
      {
        campaign_id: "sab-2026",
        interview_date: "2026-11-08",
        starts_at: "09:00",
        ends_at: "11:00",
        duration: 30,
      },
    ]);
    assert.deepEqual(savedSnapshot.rooms, [{ campaign_id: "sab-2026", room_id: "R201" }]);
    assert.deepEqual(savedSnapshot.interviewers, [
      { campaign_id: "sab-2026", interviewer_id: "U-CONTENT" },
    ]);
    assert.deepEqual(savedSnapshot.positions, [
      { campaign_id: "sab-2026", interviewer_id: "U-CONTENT", position_id: "content" },
    ]);
    assert.deepEqual(savedSnapshot.windows, [
      { campaign_id: "sab-2026", interviewer_id: "U-CONTENT", window_id: "afternoon" },
      { campaign_id: "sab-2026", interviewer_id: "U-CONTENT", window_id: "morning" },
    ]);
    assert.equal(savedSnapshot.campaignInterviewDate, "2026-11-08");

    const campaignAfter = await request("/campaign", { token: exec });
    assert.equal(campaignAfter.status, 200);
    assert.equal(campaignAfter.data.interviewDate, "2026-11-08");

    const invalidCases = [
      [{ ...validUpdatedSetup, date: "2026-10-30" }, "date"],
      [{ ...validUpdatedSetup, date: "2026-10-15" }, "date"],
      [{ ...validUpdatedSetup, duration: 25 }, "duration"],
      [{ ...validUpdatedSetup, startsAt: "10:45", endsAt: "11:00", duration: 20 }, "endsAt"],
      [
        {
          ...validUpdatedSetup,
          interviewers: [
            { id: "U-STUDENT-A", positionIds: ["content"], availabilityIds: ["morning"] },
          ],
        },
        "interviewers.0.id",
      ],
      [
        {
          ...validUpdatedSetup,
          interviewers: [
            { id: "U-CONTENT", positionIds: ["content"], availabilityIds: ["morning"] },
            { id: "U-CONTENT", positionIds: ["events"], availabilityIds: ["morning"] },
          ],
        },
        "interviewers.1.id",
      ],
      [
        {
          ...validUpdatedSetup,
          interviewers: [
            { id: "U-CONTENT", positionIds: ["unknown-pos"], availabilityIds: ["morning"] },
          ],
        },
        "interviewers.0.positionIds",
      ],
      [
        {
          ...validUpdatedSetup,
          interviewers: [
            { id: "U-CONTENT", positionIds: ["content"], availabilityIds: ["midnight"] },
          ],
        },
        "interviewers.0.availabilityIds",
      ],
      [{ ...validUpdatedSetup, roomIds: ["R201", "R201"] }, "roomIds"],
      [{ ...validUpdatedSetup, roomIds: ["R999"] }, "roomIds"],
    ];

    for (const [body, expectedField] of invalidCases) {
      const denied = await request("/interview-setup", { method: "PUT", token: exec, body });
      assert.equal(denied.status, 400, `Expected 400 for invalid ${expectedField}`);
      assert.equal(denied.data.error.code, "VALIDATION_ERROR");
      assert.ok(
        denied.data.error.fields[expectedField],
        `Expected error.fields["${expectedField}"]`,
      );
    }
    assert.deepEqual(await setupDbSnapshot(pool), savedSnapshot, "Invalid PUTs must not mutate DB");

    const restarted = await startHttpApp(t, {
      pool,
      config,
      routerFactories: domainRouterFactories,
      campaignHooks,
    });
    const afterRestart = await restarted.request("/interview-setup", { token: exec });
    assert.equal(afterRestart.status, 200);
    assert.deepEqual(afterRestart.data.setup, validUpdatedSetup);
  });

  await withHttpApp(t, setupFixture("first-run"), async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    const blank = await request("/interview-setup", { token: exec });
    assert.equal(blank.status, 200);
    assert.deepEqual(blank.data.setup.interviewers, []);
    assert.deepEqual(blank.data.setup.roomIds, []);

    const beforeFirstRun = await setupDbSnapshot(pool);
    const blocked = await request("/interview-setup", {
      method: "PUT",
      token: exec,
      body: validUpdatedSetup,
    });
    assert.equal(blocked.status, 409);
    assert.equal(blocked.data.error.code, "CAMPAIGN_NOT_PUBLISHED");
    assert.deepEqual(blocked.data.error.fields, {});
    assert.deepEqual(await setupDbSnapshot(pool), beforeFirstRun);
  });
});

test("S1 interview setup rejects malformed and injection payloads without 500 or schema mutation", async (t) => {
  await withHttpApp(t, setupFixture("standard"), async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    const control = await request("/interview-setup", { token: exec });
    t.diagnostic(`S1 control GET /interview-setup: HTTP ${control.status}`);
    assert.equal(control.status, 200);

    const schemaState = async () => {
      const tables = await pool.query(`SELECT table_name FROM information_schema.tables
        WHERE table_schema = current_schema() ORDER BY table_name`);
      const counts = await pool.query(`SELECT
        (SELECT count(*)::int FROM interview_windows) AS windows,
        (SELECT count(*)::int FROM interview_rooms) AS rooms,
        (SELECT count(*)::int FROM interview_setups) AS setups`);
      return { tables: tables.rows, counts: counts.rows[0] };
    };
    const before = await schemaState();

    const probes = [
      { ...validUpdatedSetup, date: "2026-11-05' OR '1'='1" },
      { ...validUpdatedSetup, roomIds: ["R201'; DROP TABLE interview_rooms;--"] },
      {
        ...validUpdatedSetup,
        interviewers: [
          {
            id: "U-CONTENT' OR '1'='1",
            positionIds: ["content'; DELETE FROM campaign_positions;--"],
            availabilityIds: ["morning' OR '1'='1"],
          },
        ],
      },
      {
        date: { $ne: "" },
        startsAt: ["09:00"],
        endsAt: { raw: "11:00" },
        duration: "20",
        interviewers: "U-CONTENT",
        roomIds: { id: "R201" },
      },
    ];

    for (const body of probes) {
      const response = await request("/interview-setup", { method: "PUT", token: exec, body });
      assert.equal(response.status, 400);
      assert.equal(response.data.error.code, "VALIDATION_ERROR");
    }

    const afterControl = await request("/interview-setup", { token: exec });
    assert.equal(afterControl.status, 200);
    assert.deepEqual(afterControl.data, control.data);
    assert.deepEqual(await schemaState(), before);
  });
});

test("S4 only Executive can read or edit interview setup", async (t) => {
  await withHttpApp(t, setupFixture("standard"), async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    const controlGet = await request("/interview-setup", { token: exec });
    t.diagnostic(`S4 control GET /interview-setup: HTTP ${controlGet.status}`);
    assert.equal(controlGet.status, 200);
    const controlPut = await request("/interview-setup", {
      method: "PUT",
      token: exec,
      body: validUpdatedSetup,
    });
    assert.equal(controlPut.status, 200);

    const before = await setupDbSnapshot(pool);

    for (const [method, body] of [
      ["GET", undefined],
      ["PUT", controlGet.data.setup],
    ]) {
      const unauth = await request("/interview-setup", { method, body });
      assert.equal(unauth.status, 401);
      assert.equal(unauth.data.error.code, "UNAUTHENTICATED");
      assert.deepEqual(unauth.data.error.fields, {});

      for (const email of [
        demoEmails.studentA,
        demoEmails.studentB,
        demoEmails.interviewer,
        demoEmails.communicationsInterviewer,
      ]) {
        const token = await tokenFor(request, email);
        const denied = await request("/interview-setup", { method, token, body });
        assert.equal(denied.status, 403, `Expected 403 for ${email} on ${method} /interview-setup`);
        assert.equal(denied.data.error.code, "FORBIDDEN");
        assert.deepEqual(denied.data.error.fields, {});
      }
    }

    assert.deepEqual(await setupDbSnapshot(pool), before, "Denied setup calls must not alter DB");
  });
});
