import assert from "node:assert/strict";
import { test } from "node:test";
import { seed } from "../db/seed.mjs";
import { demoData } from "../db/demo-data.mjs";
import { campaignHooks, domainRouterFactories, domainSeedComponents } from "../src/domains.mjs";
import { startHttpApp, withHttpApp } from "./helpers/app.mjs";
import { demoEmails, login } from "./helpers/fixtures.mjs";

const seededA01Note = "Executive only: review Student A's writing sample.";
const defaultGenerate = { date: "2026-11-05", startsAt: "09:00", endsAt: "11:00", duration: 20 };

async function scheduleFixture({ pool, config }) {
  await seed(pool, config, { components: domainSeedComponents });
  return { routerFactories: domainRouterFactories, campaignHooks };
}

async function tokenFor(request, email) {
  const response = await login(request, email);
  assert.equal(response.status, 200, `Login for ${email} must succeed`);
  return response.data.token;
}

async function screen(request, token, id, decision) {
  const response = await request(`/screening/${id}`, {
    method: "PATCH",
    token,
    body: { decision },
  });
  assert.equal(response.status, 200, `Screening ${id} -> ${decision} must succeed`);
  return response.data.application;
}

function assertNoInternalNote(value, forbiddenText, path = "$") {
  if (typeof value === "string") {
    assert.ok(!value.includes(forbiddenText), `Forbidden internal note leaked at ${path}`);
    return;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoInternalNote(item, forbiddenText, `${path}[${index}]`));
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      assert.notEqual(key, "internalNote", `Unexpected internalNote key at ${path}.${key}`);
      assert.notEqual(key, "internal_note", `Unexpected internal_note key at ${path}.${key}`);
      assertNoInternalNote(nested, forbiddenText, `${path}.${key}`);
    }
  }
}

async function prepareClosedSavedDraft(request, exec) {
  await screen(request, exec, "A01", "Shortlisted");
  await screen(request, exec, "A02", "Shortlisted");
  await screen(request, exec, "A03", "Rejected");
  const generated = await request("/schedule/generate", {
    method: "POST",
    token: exec,
    body: defaultGenerate,
  });
  assert.equal(generated.status, 200);
  const moved = await request("/schedule/assignments/A02", {
    method: "PUT",
    token: exec,
    body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" },
  });
  assert.equal(moved.status, 200);
  const saved = await request("/schedule/save", { method: "POST", token: exec });
  assert.equal(saved.status, 200);
  const closed = await request("/demo/advance", { method: "POST", token: exec });
  assert.equal(closed.status, 200);
  assert.equal(closed.data.phase, "Closed");
}

test("R5 schedule uses only eligible feasible assignments and reports distinct Unassigned reasons", async (t) => {
  await withHttpApp(t, scheduleFixture, async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);

    const initial = await request("/schedule", { token: exec });
    t.diagnostic(`R5 GET /schedule: HTTP ${initial.status}, code ${initial.data.error?.code}`);
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.data.schedule, {
      date: "2026-11-05",
      startsAt: "09:00",
      endsAt: "11:00",
      duration: 20,
      status: "NotGenerated",
      saved: false,
      rows: [],
      counts: { proposed: 0, conflict: 0, unassigned: 0, total: 0 },
    });

    const noShortlist = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    assert.equal(noShortlist.status, 409);
    assert.equal(noShortlist.data.error.code, "NO_SHORTLIST");
    assert.deepEqual(noShortlist.data.error.fields, {});

    const badParams = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: { date: "2026-11-06", startsAt: "08:00", endsAt: "08:10", duration: 30 },
    });
    assert.equal(badParams.status, 400);
    assert.equal(badParams.data.error.code, "VALIDATION_ERROR");
    assert.deepEqual(Object.keys(badParams.data.error.fields).sort(), [
      "date",
      "duration",
      "endsAt",
      "startsAt",
    ]);

    await screen(request, exec, "A01", "Shortlisted");
    await screen(request, exec, "A02", "Shortlisted");
    await screen(request, exec, "A03", "Rejected");

    const generated = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    assert.equal(generated.status, 200);
    assert.equal(generated.data.schedule.status, "Draft");
    assert.equal(generated.data.schedule.saved, false);
    assert.deepEqual(generated.data.schedule.counts, {
      proposed: 2,
      conflict: 0,
      unassigned: 0,
      total: 2,
    });
    assert.deepEqual(generated.data.schedule.rows, [
      {
        applicationId: "A01",
        applicantName: "Nguyen Minh Student A",
        positionId: "content",
        positionTitle: "Content",
        interviewerId: "U-CONTENT",
        interviewerName: "Trần Bảo Ngọc",
        roomId: "R201",
        roomName: "Room 201",
        startsAt: "09:00",
        endsAt: "09:20",
        status: "Proposed",
        reason: null,
        conflictWith: [],
      },
      {
        applicationId: "A02",
        applicantName: "Nguyen Minh Student A",
        positionId: "communications",
        positionTitle: "Communications",
        interviewerId: "U-COMMS",
        interviewerName: "Phạm Đức Tùng",
        roomId: "R201",
        roomName: "Room 201",
        startsAt: "09:20",
        endsAt: "09:40",
        status: "Proposed",
        reason: null,
        conflictWith: [],
      },
    ]);

    const {
      rows: [schedRow],
    } = await pool.query(
      "SELECT status, saved FROM interview_schedules WHERE campaign_id = 'sab-2026'",
    );
    assert.deepEqual(schedRow, { status: "Draft", saved: false });
    const { rows: draftRows } = await pool.query(
      "SELECT application_id, interviewer_id, room_id, starts_at, ends_at FROM schedule_assignments ORDER BY application_id",
    );
    assert.deepEqual(draftRows, [
      {
        application_id: "A01",
        interviewer_id: "U-CONTENT",
        room_id: "R201",
        starts_at: "09:00",
        ends_at: "09:20",
      },
      {
        application_id: "A02",
        interviewer_id: "U-COMMS",
        room_id: "R201",
        starts_at: "09:20",
        ends_at: "09:40",
      },
    ]);

    const baseSetup = demoData("standard").setup;

    // 1. No qualified interviewer
    assert.equal(
      (
        await request("/interview-setup", {
          method: "PUT",
          token: exec,
          body: {
            ...baseSetup,
            interviewers: [
              { id: "U-CONTENT", positionIds: ["events"], availabilityIds: ["morning"] },
              { id: "U-COMMS", positionIds: ["communications"], availabilityIds: ["morning"] },
            ],
          },
        })
      ).status,
      200,
    );
    const noQualified = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    assert.equal(noQualified.status, 200);
    assert.equal(noQualified.data.schedule.rows[0].status, "Unassigned");
    assert.equal(noQualified.data.schedule.rows[0].reason, "No qualified interviewer.");
    assert.equal(noQualified.data.schedule.rows[1].status, "Proposed");

    // 2. No shared applicant and interviewer availability
    assert.equal(
      (
        await request("/interview-setup", {
          method: "PUT",
          token: exec,
          body: {
            ...baseSetup,
            interviewers: [
              {
                id: "U-CONTENT",
                positionIds: ["content", "events"],
                availabilityIds: ["afternoon"],
              },
              { id: "U-COMMS", positionIds: ["communications"], availabilityIds: ["morning"] },
            ],
          },
        })
      ).status,
      200,
    );
    const noSharedTime = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    assert.equal(noSharedTime.status, 200);
    assert.equal(noSharedTime.data.schedule.rows[0].status, "Unassigned");
    assert.equal(
      noSharedTime.data.schedule.rows[0].reason,
      "No shared applicant and interviewer availability.",
    );
    assert.equal(noSharedTime.data.schedule.rows[1].status, "Proposed");

    // 3. No selected room available at a shared time
    assert.equal(
      (
        await request("/interview-setup", {
          method: "PUT",
          token: exec,
          body: { ...baseSetup, roomIds: [] },
        })
      ).status,
      200,
    );
    const noRoom = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    assert.equal(noRoom.status, 200);
    assert.equal(noRoom.data.schedule.rows[0].status, "Unassigned");
    assert.equal(
      noRoom.data.schedule.rows[0].reason,
      "No selected room available at a shared time.",
    );

    // 4. All valid assignments overlap another interview (single slot, same applicant A01 & A02)
    assert.equal(
      (
        await request("/interview-setup", {
          method: "PUT",
          token: exec,
          body: { ...baseSetup, startsAt: "09:00", endsAt: "09:20" },
        })
      ).status,
      200,
    );
    const overlapFull = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: { date: "2026-11-05", startsAt: "09:00", endsAt: "09:20", duration: 20 },
    });
    assert.equal(overlapFull.status, 200);
    assert.deepEqual(overlapFull.data.schedule.counts, {
      proposed: 1,
      conflict: 0,
      unassigned: 1,
      total: 2,
    });
    assert.equal(overlapFull.data.schedule.rows[0].status, "Proposed");
    assert.equal(overlapFull.data.schedule.rows[1].status, "Unassigned");
    assert.equal(
      overlapFull.data.schedule.rows[1].reason,
      "All valid assignments overlap another interview.",
    );

    // Unassigned rows must stay Shortlisted in PostgreSQL (never demoted to Rejected)
    const { rows: appStatuses } = await pool.query(
      "SELECT id, screening_status FROM applications WHERE id IN ('A01', 'A02', 'A03') ORDER BY id",
    );
    assert.deepEqual(appStatuses, [
      { id: "A01", screening_status: "Shortlisted" },
      { id: "A02", screening_status: "Shortlisted" },
      { id: "A03", screening_status: "Rejected" },
    ]);
    const {
      rows: [a02Assignment],
    } = await pool.query(
      "SELECT interviewer_id, room_id, starts_at, unassigned_reason FROM schedule_assignments WHERE application_id = 'A02'",
    );
    assert.deepEqual(a02Assignment, {
      interviewer_id: null,
      room_id: null,
      starts_at: null,
      unassigned_reason: "All valid assignments overlap another interview.",
    });
  });
});

test("R6 edits mark both overlapping applications Conflict and half-open adjacency clears conflict", async (t) => {
  await withHttpApp(t, scheduleFixture, async ({ request, pool, config }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    await screen(request, exec, "A01", "Shortlisted");
    await screen(request, exec, "A02", "Shortlisted");
    await screen(request, exec, "A03", "Shortlisted");

    const generated = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    t.diagnostic(
      `R6 POST /schedule/generate: HTTP ${generated.status}, code ${generated.data.error?.code}`,
    );
    assert.equal(generated.status, 200);
    assert.deepEqual(generated.data.schedule.counts, {
      proposed: 3,
      conflict: 0,
      unassigned: 0,
      total: 3,
    });

    // Move A03 out of 09:00-09:40 so applicant overlap tests isolate A01 & A02 cleanly
    const parkA03 = await request("/schedule/assignments/A03", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R202", startsAt: "10:00" },
    });
    assert.equal(parkA03.status, 200);
    assert.deepEqual(parkA03.data.schedule.counts, {
      proposed: 3,
      conflict: 0,
      unassigned: 0,
      total: 3,
    });

    // 1. Exact applicant overlap: A01 (09:00-09:20 R201 U-CONTENT) vs A02 (09:00-09:20 R202 U-COMMS)
    const applicantConflict = await request("/schedule/assignments/A02", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:00" },
    });
    assert.equal(applicantConflict.status, 200);
    assert.deepEqual(applicantConflict.data.schedule.counts, {
      proposed: 1,
      conflict: 2,
      unassigned: 0,
      total: 3,
    });
    const rowById = (res, id) => res.data.schedule.rows.find((row) => row.applicationId === id);
    assert.equal(rowById(applicantConflict, "A01").status, "Conflict");
    assert.deepEqual(rowById(applicantConflict, "A01").conflictWith, ["A02"]);
    assert.equal(rowById(applicantConflict, "A01").reason, "Overlapping applicant.");
    assert.equal(rowById(applicantConflict, "A02").status, "Conflict");
    assert.deepEqual(rowById(applicantConflict, "A02").conflictWith, ["A01"]);
    assert.equal(rowById(applicantConflict, "A02").reason, "Overlapping applicant.");

    // 2. Minute-precision partial overlap: A02 at 09:10-09:30 overlaps A01 (09:00-09:20)
    const partialConflict = await request("/schedule/assignments/A02", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:10" },
    });
    assert.equal(partialConflict.status, 200);
    assert.equal(rowById(partialConflict, "A01").status, "Conflict");
    assert.equal(rowById(partialConflict, "A02").status, "Conflict");
    assert.equal(rowById(partialConflict, "A02").endsAt, "09:30");

    // 3. Half-open adjacency (09:00-09:20 and 09:20-09:40) clears conflict
    const adjacent = await request("/schedule/assignments/A02", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" },
    });
    assert.equal(adjacent.status, 200);
    assert.deepEqual(adjacent.data.schedule.counts, {
      proposed: 3,
      conflict: 0,
      unassigned: 0,
      total: 3,
    });
    assert.equal(rowById(adjacent, "A01").status, "Proposed");
    assert.deepEqual(rowById(adjacent, "A01").conflictWith, []);
    assert.equal(rowById(adjacent, "A01").reason, null);
    assert.equal(rowById(adjacent, "A02").status, "Proposed");

    // 4. Interviewer overlap: A03 (Student B, U-CONTENT, R202, 09:00) vs A01 (Student A, U-CONTENT, R201, 09:00)
    const interviewerConflict = await request("/schedule/assignments/A03", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R202", startsAt: "09:00" },
    });
    assert.equal(interviewerConflict.status, 200);
    assert.equal(rowById(interviewerConflict, "A01").status, "Conflict");
    assert.deepEqual(rowById(interviewerConflict, "A01").conflictWith, ["A03"]);
    assert.equal(rowById(interviewerConflict, "A01").reason, "Overlapping interviewer.");
    assert.equal(rowById(interviewerConflict, "A03").status, "Conflict");
    assert.deepEqual(rowById(interviewerConflict, "A03").conflictWith, ["A01"]);
    assert.equal(rowById(interviewerConflict, "A03").reason, "Overlapping interviewer.");

    // 5. Room overlap: A03 (Student B, U-CONTENT, R202, 09:20) vs A02 (Student A, U-COMMS, R202, 09:20)
    const roomConflict = await request("/schedule/assignments/A03", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R202", startsAt: "09:20" },
    });
    assert.equal(roomConflict.status, 200);
    assert.equal(rowById(roomConflict, "A02").status, "Conflict");
    assert.deepEqual(rowById(roomConflict, "A02").conflictWith, ["A03"]);
    assert.equal(rowById(roomConflict, "A02").reason, "Overlapping room.");
    assert.equal(rowById(roomConflict, "A03").status, "Conflict");
    assert.deepEqual(rowById(roomConflict, "A03").conflictWith, ["A02"]);
    assert.equal(rowById(roomConflict, "A03").reason, "Overlapping room.");

    // Restart persistence preserves draft & conflict calculation from DB
    const restarted = await startHttpApp(t, {
      pool,
      config,
      routerFactories: domainRouterFactories,
      campaignHooks,
    });
    const persisted = await restarted.request("/schedule", { token: exec });
    assert.equal(persisted.status, 200);
    assert.deepEqual(persisted.data.schedule, roomConflict.data.schedule);

    // 6. Clear assignment -> Unassigned
    const cleared = await request("/schedule/assignments/A03", {
      method: "PUT",
      token: exec,
      body: { assignment: null },
    });
    assert.equal(cleared.status, 200);
    assert.deepEqual(cleared.data.schedule.counts, {
      proposed: 2,
      conflict: 0,
      unassigned: 1,
      total: 3,
    });
    assert.equal(rowById(cleared, "A03").status, "Unassigned");
    assert.equal(rowById(cleared, "A03").reason, "No slot has been selected.");
    assert.equal(rowById(cleared, "A02").status, "Proposed");

    // 7. Invalid edits return 400 and preserve DB; non-shortlisted returns 404
    const beforeInvalid = (
      await pool.query("SELECT * FROM schedule_assignments ORDER BY application_id")
    ).rows;
    const badInterviewer = await request("/schedule/assignments/A01", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-COMMS", roomId: "R201", startsAt: "09:00" },
    });
    assert.equal(badInterviewer.status, 400);
    assert.ok(badInterviewer.data.error.fields.interviewerId);

    const badTime = await request("/schedule/assignments/A01", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R201", startsAt: "10:50" },
    });
    assert.equal(badTime.status, 400);
    assert.ok(badTime.data.error.fields.startsAt);

    const badRoom = await request("/schedule/assignments/A01", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R999", startsAt: "09:00" },
    });
    assert.equal(badRoom.status, 400);
    assert.ok(badRoom.data.error.fields.roomId);

    assert.deepEqual(
      (await pool.query("SELECT * FROM schedule_assignments ORDER BY application_id")).rows,
      beforeInvalid,
    );

    await screen(request, exec, "A03", "Rejected");
    const notShortlisted = await request("/schedule/assignments/A03", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R201", startsAt: "10:00" },
    });
    assert.equal(notShortlisted.status, 404);
    assert.equal(notShortlisted.data.error.code, "NOT_SHORTLISTED");
  });
});

test("R7 confirm blocks invalid state and locks mutations across all domains", async (t) => {
  await withHttpApp(t, scheduleFixture, async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);

    // 1. Blocked while Open
    const openBlocked = await request("/schedule/confirm", { method: "POST", token: exec });
    t.diagnostic(
      `R7 POST /schedule/confirm (Open): HTTP ${openBlocked.status}, code ${openBlocked.data.error?.code}`,
    );
    assert.equal(openBlocked.status, 409);
    assert.equal(openBlocked.data.error.code, "CONFIRMATION_BLOCKED");
    assert.deepEqual(openBlocked.data.error.applicationIds, []);
    assert.deepEqual(openBlocked.data.error.fields, {});

    // Advance to Closed
    assert.equal((await request("/demo/advance", { method: "POST", token: exec })).status, 200);

    // 2. Blocked while A03 is Pending
    await screen(request, exec, "A01", "Shortlisted");
    await screen(request, exec, "A02", "Shortlisted");
    const pendingBlocked = await request("/schedule/confirm", { method: "POST", token: exec });
    assert.equal(pendingBlocked.status, 409);
    assert.equal(pendingBlocked.data.error.code, "CONFIRMATION_BLOCKED");
    assert.deepEqual(pendingBlocked.data.error.applicationIds, ["A03"]);

    await screen(request, exec, "A03", "Rejected");

    // 3. Blocked when no draft generated
    const noDraftBlocked = await request("/schedule/confirm", { method: "POST", token: exec });
    assert.equal(noDraftBlocked.status, 409);
    assert.equal(noDraftBlocked.data.error.code, "CONFIRMATION_BLOCKED");
    assert.deepEqual(noDraftBlocked.data.error.applicationIds, ["A01", "A02"]);

    assert.equal(
      (
        await request("/schedule/generate", {
          method: "POST",
          token: exec,
          body: defaultGenerate,
        })
      ).status,
      200,
    );

    // 4. Blocked on Conflict
    assert.equal(
      (
        await request("/schedule/assignments/A02", {
          method: "PUT",
          token: exec,
          body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:00" },
        })
      ).status,
      200,
    );
    assert.equal((await request("/schedule/save", { method: "POST", token: exec })).status, 200);
    const conflictBlocked = await request("/schedule/confirm", { method: "POST", token: exec });
    assert.equal(conflictBlocked.status, 409);
    assert.equal(conflictBlocked.data.error.code, "CONFIRMATION_BLOCKED");
    assert.deepEqual(conflictBlocked.data.error.applicationIds, ["A01", "A02"]);

    // 5. Blocked on Unassigned
    assert.equal(
      (
        await request("/schedule/assignments/A02", {
          method: "PUT",
          token: exec,
          body: { assignment: null },
        })
      ).status,
      200,
    );
    assert.equal((await request("/schedule/save", { method: "POST", token: exec })).status, 200);
    const unassignedBlocked = await request("/schedule/confirm", { method: "POST", token: exec });
    assert.equal(unassignedBlocked.status, 409);
    assert.equal(unassignedBlocked.data.error.code, "CONFIRMATION_BLOCKED");
    assert.deepEqual(unassignedBlocked.data.error.applicationIds, ["A02"]);

    // 6. Blocked on unsaved draft
    assert.equal(
      (
        await request("/schedule/assignments/A02", {
          method: "PUT",
          token: exec,
          body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:20" },
        })
      ).status,
      200,
    );
    const unsavedBlocked = await request("/schedule/confirm", { method: "POST", token: exec });
    assert.equal(unsavedBlocked.status, 409);
    assert.equal(unsavedBlocked.data.error.code, "CONFIRMATION_BLOCKED");
    assert.deepEqual(unsavedBlocked.data.error.applicationIds, []);

    const beforeConfirm = await pool.query(
      "SELECT schedule_confirmed FROM campaign_state WHERE id = 'sab-2026'",
    );
    assert.equal(beforeConfirm.rows[0].schedule_confirmed, false);
    assert.equal((await pool.query("SELECT * FROM confirmed_interviews")).rowCount, 0);

    // Positive control: save then confirm
    assert.equal((await request("/schedule/save", { method: "POST", token: exec })).status, 200);
    const confirmed = await request("/schedule/confirm", { method: "POST", token: exec });
    assert.equal(confirmed.status, 200);
    assert.equal(confirmed.data.schedule.status, "Confirmed");
    assert.equal(confirmed.data.schedule.saved, true);
    assert.deepEqual(confirmed.data.schedule.counts, {
      proposed: 2,
      conflict: 0,
      unassigned: 0,
      total: 2,
    });

    const {
      rows: [lockedState],
    } = await pool.query("SELECT schedule_confirmed FROM campaign_state WHERE id = 'sab-2026'");
    assert.equal(lockedState.schedule_confirmed, true);
    const { rows: confirmedRows } = await pool.query(
      "SELECT application_id, interviewer_id, room_id, starts_at, ends_at FROM confirmed_interviews ORDER BY application_id",
    );
    assert.deepEqual(confirmedRows, [
      {
        application_id: "A01",
        interviewer_id: "U-CONTENT",
        room_id: "R201",
        starts_at: "09:00",
        ends_at: "09:20",
      },
      {
        application_id: "A02",
        interviewer_id: "U-COMMS",
        room_id: "R202",
        starts_at: "09:20",
        ends_at: "09:40",
      },
    ]);

    // Post-confirm locks across campaign, setup, screening, and schedule
    const fixture = demoData("standard");
    const lockedCalls = [
      ["PUT", "/campaign/draft", fixture.campaign],
      ["POST", "/campaign/publish", undefined],
      ["PUT", "/interview-setup", fixture.setup],
      ["PATCH", "/screening/A01", { decision: "Rejected" }],
      ["POST", "/schedule/generate", defaultGenerate],
      ["PUT", "/schedule/assignments/A02", { assignment: null }],
      ["POST", "/schedule/save", undefined],
      ["POST", "/schedule/confirm", undefined],
    ];
    for (const [method, path, body] of lockedCalls) {
      const denied = await request(path, { method, token: exec, body });
      assert.equal(denied.status, 409, `Expected 409 SCHEDULE_LOCKED for ${method} ${path}`);
      assert.equal(denied.data.error.code, "SCHEDULE_LOCKED");
      assert.deepEqual(denied.data.error.fields, {});
    }

    // Export CSV and Closed -> PostInterview advance remain allowed
    const exported = await request("/schedule/export", { token: exec });
    assert.equal(exported.status, 200);
    assert.match(exported.headers.get("content-type") ?? "", /^text\/csv\b/i);
    assert.ok(exported.data.includes("Application ID"));
    assert.ok(exported.data.includes("A01"));
    assert.ok(exported.data.includes("A02"));
    assert.ok(!exported.data.includes(seededA01Note));

    const postInterview = await request("/demo/advance", { method: "POST", token: exec });
    assert.equal(postInterview.status, 200);
    assert.deepEqual(postInterview.data, {
      phase: "PostInterview",
      now: "2026-11-06T00:00:00+07:00",
      canAdvance: false,
    });
  });
});

test("R7 concurrent screening or schedule edit racing confirm never commits an invalid confirmed schedule", async (t) => {
  await t.test("screening change racing confirm", async (sub) => {
    await withHttpApp(sub, scheduleFixture, async ({ request, pool }) => {
      const exec = await tokenFor(request, demoEmails.exec);
      await prepareClosedSavedDraft(request, exec);

      const blocker = await pool.connect();
      try {
        await blocker.query("BEGIN");
        await blocker.query("SELECT id FROM campaign_state WHERE id = 'sab-2026' FOR UPDATE");
        const confirmPromise = request("/schedule/confirm", { method: "POST", token: exec });
        const patchPromise = request("/screening/A03", {
          method: "PATCH",
          token: exec,
          body: { decision: "Shortlisted" },
        });
        await new Promise((resolve) => setTimeout(resolve, 80));
        await blocker.query("ROLLBACK");
        const [confirmRes, patchRes] = await Promise.all([confirmPromise, patchPromise]);

        if (confirmRes.status === 200) {
          assert.equal(patchRes.status, 409);
          assert.equal(patchRes.data.error.code, "SCHEDULE_LOCKED");
        } else {
          assert.equal(patchRes.status, 200);
          assert.equal(confirmRes.status, 409);
          assert.equal(confirmRes.data.error.code, "CONFIRMATION_BLOCKED");
          assert.ok(confirmRes.data.error.applicationIds.includes("A03"));
        }

        const {
          rows: [state],
        } = await pool.query("SELECT schedule_confirmed FROM campaign_state WHERE id = 'sab-2026'");
        const { rows: confirmed } = await pool.query(
          "SELECT application_id FROM confirmed_interviews ORDER BY application_id",
        );
        const {
          rows: [a03],
        } = await pool.query("SELECT screening_status FROM applications WHERE id = 'A03'");
        if (state.schedule_confirmed) {
          assert.equal(a03.screening_status, "Rejected");
          assert.deepEqual(
            confirmed.map((r) => r.application_id),
            ["A01", "A02"],
          );
        } else {
          assert.equal(a03.screening_status, "Shortlisted");
          assert.equal(confirmed.length, 0);
        }
      } finally {
        await blocker.query("ROLLBACK").catch(() => {});
        blocker.release();
      }
    });
  });

  await t.test("conflicting assignment edit racing confirm", async (sub) => {
    await withHttpApp(sub, scheduleFixture, async ({ request, pool }) => {
      const exec = await tokenFor(request, demoEmails.exec);
      await prepareClosedSavedDraft(request, exec);

      const blocker = await pool.connect();
      try {
        await blocker.query("BEGIN");
        await blocker.query("SELECT id FROM campaign_state WHERE id = 'sab-2026' FOR UPDATE");
        const confirmPromise = request("/schedule/confirm", { method: "POST", token: exec });
        const conflictEditPromise = request("/schedule/assignments/A02", {
          method: "PUT",
          token: exec,
          body: { interviewerId: "U-COMMS", roomId: "R202", startsAt: "09:00" },
        });
        await new Promise((resolve) => setTimeout(resolve, 80));
        await blocker.query("ROLLBACK");
        const [confirmRes, editRes] = await Promise.all([confirmPromise, conflictEditPromise]);

        if (confirmRes.status === 200) {
          assert.equal(editRes.status, 409);
          assert.equal(editRes.data.error.code, "SCHEDULE_LOCKED");
        } else {
          assert.equal(editRes.status, 200);
          assert.equal(confirmRes.status, 409);
          assert.equal(confirmRes.data.error.code, "CONFIRMATION_BLOCKED");
        }

        const {
          rows: [state],
        } = await pool.query("SELECT schedule_confirmed FROM campaign_state WHERE id = 'sab-2026'");
        const { rows: confirmed } = await pool.query(
          "SELECT application_id, starts_at, ends_at FROM confirmed_interviews ORDER BY application_id",
        );
        if (state.schedule_confirmed) {
          assert.deepEqual(confirmed, [
            { application_id: "A01", starts_at: "09:00", ends_at: "09:20" },
            { application_id: "A02", starts_at: "09:20", ends_at: "09:40" },
          ]);
        } else {
          assert.equal(confirmed.length, 0);
        }
      } finally {
        await blocker.query("ROLLBACK").catch(() => {});
        blocker.release();
      }
    });
  });
});

test("S1 and S4 schedule endpoints reject injection/malformed inputs and enforce Executive-only access", async (t) => {
  await withHttpApp(t, scheduleFixture, async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    const controlGet = await request("/schedule", { token: exec });
    t.diagnostic(`S1/S4 control GET /schedule: HTTP ${controlGet.status}`);
    assert.equal(controlGet.status, 200);

    await screen(request, exec, "A01", "Shortlisted");
    await screen(request, exec, "A02", "Shortlisted");
    await screen(request, exec, "A03", "Rejected");
    const draft = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    assert.equal(draft.status, 200);

    // S4 non-vacuous note check: verify A01 note is nonempty in DB and absent from schedule JSON & CSV
    const {
      rows: [a01Db],
    } = await pool.query("SELECT internal_note FROM applications WHERE id = 'A01'");
    assert.equal(a01Db.internal_note, seededA01Note);
    assertNoInternalNote(draft.data, seededA01Note);
    const csvControl = await request("/schedule/export", { token: exec });
    assert.equal(csvControl.status, 200);
    assert.ok(!csvControl.data.includes(seededA01Note));

    // S1 injection & malformed probes
    const badGen = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: {
        date: "2026-11-05' OR '1'='1",
        startsAt: { bad: 1 },
        endsAt: ["11:00"],
        duration: "20",
      },
    });
    assert.equal(badGen.status, 400);
    assert.equal(badGen.data.error.code, "VALIDATION_ERROR");

    const sqliId = await request(`/schedule/assignments/${encodeURIComponent("A01' OR '1'='1")}`, {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R201", startsAt: "09:00" },
    });
    assert.equal(sqliId.status, 404);
    assert.equal(sqliId.data.error.code, "NOT_SHORTLISTED");

    const sqliBody = await request("/schedule/assignments/A01", {
      method: "PUT",
      token: exec,
      body: {
        interviewerId: "U-CONTENT'; DROP TABLE schedule_assignments;--",
        roomId: "R201' OR '1'='1",
        startsAt: "09:00",
      },
    });
    assert.equal(sqliBody.status, 400);
    assert.equal(sqliBody.data.error.code, "VALIDATION_ERROR");

    const badPath = await request("/schedule/assignments/%E0%A4%A", {
      method: "PUT",
      token: exec,
      body: { assignment: null },
    });
    assert.equal(badPath.status, 400);
    assert.equal(badPath.data.error.code, "INVALID_PATH");

    // S4 auth & role guards across all 6 schedule endpoints
    const endpoints = [
      ["GET", "/schedule", undefined],
      ["POST", "/schedule/generate", defaultGenerate],
      ["PUT", "/schedule/assignments/A01", { assignment: null }],
      ["POST", "/schedule/save", undefined],
      ["POST", "/schedule/confirm", undefined],
      ["GET", "/schedule/export", undefined],
    ];
    for (const [method, path, body] of endpoints) {
      const unauth = await request(path, { method, body });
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
        const denied = await request(path, { method, token, body });
        assert.equal(denied.status, 403, `Expected 403 for ${email} on ${method} ${path}`);
        assert.equal(denied.data.error.code, "FORBIDDEN");
        assert.deepEqual(denied.data.error.fields, {});
      }
    }

    const stillIntact = await request("/schedule", { token: exec });
    assert.equal(stillIntact.status, 200);
    assert.deepEqual(stillIntact.data.schedule, draft.data.schedule);
  });
});

test("R6 empty assignment payload returns all required field errors", async (t) => {
  await withHttpApp(t, scheduleFixture, async ({ request, pool }) => {
    const exec = await tokenFor(request, demoEmails.exec);
    await screen(request, exec, "A01", "Shortlisted");
    await screen(request, exec, "A02", "Shortlisted");
    await screen(request, exec, "A03", "Rejected");

    const generated = await request("/schedule/generate", {
      method: "POST",
      token: exec,
      body: defaultGenerate,
    });
    assert.equal(generated.status, 200);

    // Positive control: valid assignment succeeds
    const valid = await request("/schedule/assignments/A01", {
      method: "PUT",
      token: exec,
      body: { interviewerId: "U-CONTENT", roomId: "R201", startsAt: "09:00" },
    });
    assert.equal(valid.status, 200);
    assert.equal(
      valid.data.schedule.rows.find((row) => row.applicationId === "A01").status,
      "Proposed",
    );

    const before = (await pool.query("SELECT * FROM schedule_assignments ORDER BY application_id"))
      .rows;

    const empty = await request("/schedule/assignments/A01", {
      method: "PUT",
      token: exec,
      body: {},
    });
    t.diagnostic(
      `R6 empty PUT /schedule/assignments/A01: HTTP ${empty.status}, fields=${JSON.stringify(empty.data.error?.fields)}`,
    );
    assert.equal(empty.status, 400);
    assert.equal(empty.data.error.code, "VALIDATION_ERROR");
    assert.deepEqual(Object.keys(empty.data.error.fields).sort(), [
      "interviewerId",
      "roomId",
      "startsAt",
    ]);
    for (const key of ["interviewerId", "roomId", "startsAt"]) {
      assert.equal(typeof empty.data.error.fields[key], "string");
      assert.ok(empty.data.error.fields[key].trim().length > 0);
    }

    assert.deepEqual(
      (await pool.query("SELECT * FROM schedule_assignments ORDER BY application_id")).rows,
      before,
      "Empty assignment payload must not mutate persisted draft assignments",
    );
  });
});
