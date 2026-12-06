import { HttpError, invalid } from "../middleware/errors.mjs";
import { requireUnlocked } from "./campaign-state.mjs";
import { isTime, minutes } from "./interview-setup.mjs";
import { readSetupAndCatalog } from "../repositories/interview-setup.mjs";
import {
  clearDraftAssignment,
  commitConfirmedSchedule,
  deleteDraftAssignmentForApplication,
  listPendingApplicationIds,
  markDraftUnsaved,
  markScheduleSaved,
  readConfirmedInterviews,
  readDraftAssignments,
  readScheduleRow,
  readShortlistedApplications,
  replaceDraftSchedule,
  upsertDraftAssignment,
} from "../repositories/scheduling.mjs";

function timeOf(totalMinutes) {
  return `${String(Math.floor(totalMinutes / 60)).padStart(2, "0")}:${String(totalMinutes % 60).padStart(2, "0")}`;
}

function windowErrors(settings, setup) {
  const fields = {};
  const { date, startsAt, endsAt, duration } = settings;
  if (date !== setup.date) fields.date = "Use the configured interview date.";
  if (duration !== setup.duration)
    fields.duration = "Use the campaign's common interview duration.";
  if (!isTime(startsAt) || startsAt < setup.startsAt || startsAt >= setup.endsAt) {
    fields.startsAt = "Start within the configured window.";
  }
  if (
    !isTime(endsAt) ||
    endsAt > setup.endsAt ||
    endsAt <= setup.startsAt ||
    (isTime(startsAt) && minutes(endsAt) - minutes(startsAt) < setup.duration)
  ) {
    fields.endsAt = "Leave a full slot inside the configured window.";
  }
  return fields;
}

function availableFor(windows, availabilityIds, startsAt, endsAt) {
  return windows.some(
    (window) =>
      availabilityIds.includes(window.id) && startsAt >= window.startsAt && endsAt <= window.endsAt,
  );
}

function assignmentErrors(setup, catalog, app, draft, assignment) {
  const fields = windowErrors(draft, setup);
  const { startsAt, interviewerId, roomId } = assignment;
  const validStart =
    isTime(startsAt) &&
    startsAt >= draft.startsAt &&
    minutes(startsAt) + draft.duration <= minutes(draft.endsAt);
  if (!validStart) {
    fields.startsAt = "Choose a full slot within the draft window.";
  }
  const endsAt = validStart ? timeOf(minutes(startsAt) + draft.duration) : null;
  const interviewer = setup.interviewers.find(({ id }) => id === interviewerId);
  if (!interviewer?.positionIds.includes(app.positionId)) {
    fields.interviewerId = "Choose an interviewer qualified for this position.";
  } else if (
    validStart &&
    (!availableFor(catalog.windows, app.availabilityIds, startsAt, endsAt) ||
      !availableFor(catalog.windows, interviewer.availabilityIds, startsAt, endsAt))
  ) {
    fields.startsAt = "Choose a time shared by the applicant and interviewer.";
  }
  const room = catalog.rooms.find(({ id }) => id === roomId);
  if (
    !setup.roomIds.includes(roomId) ||
    !room ||
    (validStart && !availableFor(catalog.windows, room.availabilityIds, startsAt, endsAt))
  ) {
    fields.roomId = "Choose a selected room available at this time.";
  }
  return fields;
}

function collision(a, b) {
  if (a.startsAt >= b.endsAt || b.startsAt >= a.endsAt) return [];
  const kinds = [];
  if (a.applicantId === b.applicantId) kinds.push("applicant");
  if (a.interviewerId === b.interviewerId) kinds.push("interviewer");
  if (a.roomId === b.roomId) kinds.push("room");
  return kinds;
}

function firstAvailable(setup, catalog, app, draft, assigned) {
  const qualified = setup.interviewers
    .filter((person) => person.positionIds.includes(app.positionId))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (!qualified.length) return { reason: "No qualified interviewer." };

  let shared = false;
  let roomFound = false;
  const roomIds = [...setup.roomIds].sort();
  const roomById = new Map(catalog.rooms.map((room) => [room.id, room]));
  const endLimit = minutes(draft.endsAt);

  for (
    let time = minutes(draft.startsAt);
    time + draft.duration <= endLimit;
    time += draft.duration
  ) {
    const startsAt = timeOf(time);
    const endsAt = timeOf(time + draft.duration);
    if (!availableFor(catalog.windows, app.availabilityIds, startsAt, endsAt)) continue;
    for (const interviewer of qualified) {
      if (!availableFor(catalog.windows, interviewer.availabilityIds, startsAt, endsAt)) continue;
      shared = true;
      for (const roomId of roomIds) {
        const room = roomById.get(roomId);
        if (!room || !availableFor(catalog.windows, room.availabilityIds, startsAt, endsAt))
          continue;
        roomFound = true;
        const candidate = {
          interviewerId: interviewer.id,
          roomId,
          startsAt,
          endsAt,
          applicantId: app.applicantId,
        };
        if (!assigned.some((row) => collision(row, candidate).length)) return { candidate };
      }
    }
  }

  if (!shared) return { reason: "No shared applicant and interviewer availability." };
  if (!roomFound) return { reason: "No selected room available at a shared time." };
  return { reason: "All valid assignments overlap another interview." };
}

function positionTitlesMap(published) {
  return new Map(
    published?.departments.flatMap(({ positions }) =>
      positions.map(({ id, title }) => [id, title]),
    ) ?? [],
  );
}

function buildDraftRows(setup, catalog, published, apps, draft, assignmentMap) {
  const positionNames = positionTitlesMap(published);
  const interviewerNames = new Map(catalog.interviewers.map(({ id, name }) => [id, name]));
  const roomNames = new Map(catalog.rooms.map(({ id, name }) => [id, name]));

  const rows = apps.map((app) => {
    const assignment = assignmentMap.get(app.id);
    const base = {
      applicationId: app.id,
      applicantName: app.studentName,
      positionId: app.positionId,
      positionTitle: positionNames.get(app.positionId) ?? app.positionId,
      interviewerId: null,
      interviewerName: null,
      roomId: null,
      roomName: null,
      startsAt: null,
      endsAt: null,
      status: "Unassigned",
      reason: assignment?.unassignedReason ?? "No slot has been selected.",
      conflictWith: [],
    };
    if (!assignment?.startsAt) return base;
    if (Object.keys(assignmentErrors(setup, catalog, app, draft, assignment)).length) {
      return {
        ...base,
        reason: "The assignment no longer fits the interview setup or availability.",
      };
    }
    const { interviewerId, roomId, startsAt } = assignment;
    return {
      ...base,
      interviewerId,
      roomId,
      startsAt,
      endsAt: timeOf(minutes(startsAt) + draft.duration),
      interviewerName: interviewerNames.get(interviewerId) ?? interviewerId,
      roomName: roomNames.get(roomId) ?? roomId,
      status: "Proposed",
      reason: null,
    };
  });

  const assigned = rows.filter(({ startsAt }) => startsAt !== null);
  const applicantIds = new Map(apps.map(({ id, applicantId }) => [id, applicantId]));
  const conflicts = new Map(assigned.map((row) => [row.applicationId, new Set()]));

  assigned.forEach((left, index) => {
    for (const right of assigned.slice(index + 1)) {
      const types = collision(
        { ...left, applicantId: applicantIds.get(left.applicationId) },
        { ...right, applicantId: applicantIds.get(right.applicationId) },
      );
      if (!types.length) continue;
      left.conflictWith.push(right.applicationId);
      right.conflictWith.push(left.applicationId);
      for (const type of types) {
        conflicts.get(left.applicationId).add(type);
        conflicts.get(right.applicationId).add(type);
      }
    }
  });

  for (const row of assigned) {
    const resourceTypes = conflicts.get(row.applicationId);
    if (resourceTypes.size) {
      row.status = "Conflict";
      row.reason = `Overlapping ${["applicant", "interviewer", "room"].filter((kind) => resourceTypes.has(kind)).join(", ")}.`;
    }
  }

  return rows;
}

function summarize(rows) {
  const counts = { proposed: 0, conflict: 0, unassigned: 0, total: rows.length };
  for (const row of rows) counts[row.status.toLowerCase()] += 1;
  return counts;
}

export async function getSchedule(db, state) {
  const scheduleRow = await readScheduleRow(db, state.id);
  const { setup, catalog } = await readSetupAndCatalog(db, state.id);

  if (!scheduleRow) {
    return {
      date: setup.date,
      startsAt: setup.startsAt,
      endsAt: setup.endsAt,
      duration: setup.duration,
      status: "NotGenerated",
      saved: false,
      rows: [],
      counts: { proposed: 0, conflict: 0, unassigned: 0, total: 0 },
    };
  }

  if (scheduleRow.status === "Confirmed") {
    const confirmed = await readConfirmedInterviews(db, state.id);
    const rows = confirmed.map((row) => ({
      ...row,
      status: "Proposed",
      reason: null,
      conflictWith: [],
    }));
    return {
      date: scheduleRow.date,
      startsAt: scheduleRow.startsAt,
      endsAt: scheduleRow.endsAt,
      duration: scheduleRow.duration,
      status: "Confirmed",
      saved: true,
      rows,
      counts: summarize(rows),
    };
  }

  const apps = await readShortlistedApplications(db, state.id);
  const assignmentMap = await readDraftAssignments(db, state.id);
  const rows = buildDraftRows(setup, catalog, state.published, apps, scheduleRow, assignmentMap);
  return {
    date: scheduleRow.date,
    startsAt: scheduleRow.startsAt,
    endsAt: scheduleRow.endsAt,
    duration: scheduleRow.duration,
    status: "Draft",
    saved: scheduleRow.saved,
    rows,
    counts: summarize(rows),
  };
}

export async function generateSchedule(db, state, body) {
  requireUnlocked(state);
  const { setup, catalog } = await readSetupAndCatalog(db, state.id);
  const settings = {
    date: body.date,
    startsAt: body.startsAt,
    endsAt: body.endsAt,
    duration: body.duration,
  };
  invalid(windowErrors(settings, setup));

  const apps = await readShortlistedApplications(db, state.id);
  if (!apps.length) {
    throw new HttpError(409, "NO_SHORTLIST", "Shortlist at least one application.");
  }

  const assigned = [];
  const assignments = [];
  for (const app of apps) {
    const { candidate, reason } = firstAvailable(setup, catalog, app, settings, assigned);
    if (candidate) {
      assigned.push(candidate);
      assignments.push({
        applicationId: app.id,
        interviewerId: candidate.interviewerId,
        roomId: candidate.roomId,
        startsAt: candidate.startsAt,
        endsAt: candidate.endsAt,
        unassignedReason: null,
      });
    } else {
      assignments.push({
        applicationId: app.id,
        interviewerId: null,
        roomId: null,
        startsAt: null,
        endsAt: null,
        unassignedReason: reason,
      });
    }
  }

  await replaceDraftSchedule(db, state.id, settings, assignments);
  return getSchedule(db, state);
}

export async function updateAssignment(db, state, applicationId, body) {
  requireUnlocked(state);
  const draft = await readScheduleRow(db, state.id);
  if (!draft) {
    throw new HttpError(409, "NO_DRAFT", "Generate an interview draft first.");
  }

  const apps = await readShortlistedApplications(db, state.id);
  const app = apps.find(({ id }) => id === applicationId);
  if (!app) {
    throw new HttpError(404, "NOT_SHORTLISTED", "This application is not on the shortlist.");
  }

  if (body.assignment === null) {
    await clearDraftAssignment(db, state.id, app.id);
  } else {
    const { setup, catalog } = await readSetupAndCatalog(db, state.id);
    const assignment = {
      interviewerId: body.interviewerId,
      roomId: body.roomId,
      startsAt: body.startsAt,
    };
    invalid(assignmentErrors(setup, catalog, app, draft, assignment));
    const endsAt = timeOf(minutes(assignment.startsAt) + draft.duration);
    await upsertDraftAssignment(db, state.id, app.id, { ...assignment, endsAt });
  }

  return getSchedule(db, state);
}

export async function saveSchedule(db, state) {
  requireUnlocked(state);
  const draft = await readScheduleRow(db, state.id);
  if (!draft) {
    throw new HttpError(409, "NO_DRAFT", "Generate an interview draft first.");
  }
  await markScheduleSaved(db, state.id, true);
  return getSchedule(db, state);
}

function confirmationBlocked(message, applicationIds = []) {
  throw new HttpError(409, "CONFIRMATION_BLOCKED", message, {}, { applicationIds });
}

export async function confirmSchedule(db, state, clock) {
  requireUnlocked(state);
  if (clock.fromState(state).phase !== "Closed") {
    confirmationBlocked("Applications must be closed before confirmation.");
  }

  const pending = await listPendingApplicationIds(db, state.id);
  if (pending.length) {
    confirmationBlocked("Review every application before confirmation.", pending);
  }

  const eligible = await readShortlistedApplications(db, state.id);
  if (!eligible.length) {
    confirmationBlocked("Shortlist at least one application.");
  }

  const draft = await readScheduleRow(db, state.id);
  if (!draft) {
    confirmationBlocked(
      "Generate an interview draft.",
      eligible.map(({ id }) => id),
    );
  }

  const view = await getSchedule(db, state);
  const blocked = view.rows
    .filter(({ status }) => status !== "Proposed")
    .map(({ applicationId }) => applicationId);
  if (blocked.length) {
    confirmationBlocked("Resolve the unassigned or conflicting interviews.", blocked);
  }

  if (!draft.saved) {
    confirmationBlocked("Save the draft before confirmation.");
  }

  await commitConfirmedSchedule(db, state.id, state.now, draft.date, view.rows);
  return getSchedule(db, { ...state, locked: true });
}

export async function invalidateScheduleDraft(db, { campaignId, applicationId, decision }) {
  await markDraftUnsaved(db, campaignId);
  if (decision !== "Shortlisted") {
    await deleteDraftAssignmentForApplication(db, campaignId, applicationId);
  }
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\s]*[=+\-@]/u.test(text) || /^[\t\r\n]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export async function exportScheduleCsv(db, state) {
  const schedule = await getSchedule(db, state);
  const headers = [
    "Application ID",
    "Applicant",
    "Position",
    "Interviewer",
    "Room",
    "Start",
    "End",
    "Status",
    "Reason",
  ];
  const rows = schedule.rows.map((row) => [
    row.applicationId,
    row.applicantName,
    row.positionTitle,
    row.interviewerName,
    row.roomName,
    row.startsAt,
    row.endsAt,
    row.status,
    row.reason,
  ]);
  return [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
