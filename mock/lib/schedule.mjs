import { positions } from "./state.mjs";
import { isTime, minutes, timeOf } from "./validation.mjs";

export function shortlist(state) {
  return state.applications
    .filter(({ screeningStatus }) => screeningStatus === "Shortlisted")
    .sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
}

export function windowErrors(settings, setup) {
  const fields = {};
  const { date, startsAt, endsAt, duration } = settings;
  if (date !== setup.date) fields.date = "Use the configured interview date.";
  if (duration !== setup.duration)
    fields.duration = "Use the campaign's common interview duration.";
  if (!isTime(startsAt) || startsAt < setup.startsAt || startsAt >= setup.endsAt)
    fields.startsAt = "Start within the configured window.";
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

function availableFor(state, availabilityIds, startsAt, endsAt) {
  return state.windows.some(
    (window) =>
      availabilityIds.includes(window.id) && startsAt >= window.startsAt && endsAt <= window.endsAt,
  );
}

export function assignmentErrors(state, app, draft, assignment) {
  const fields = windowErrors(draft, state.setup);
  const { startsAt, interviewerId, roomId } = assignment;
  if (
    !isTime(startsAt) ||
    startsAt < draft.startsAt ||
    minutes(startsAt) + draft.duration > minutes(draft.endsAt)
  ) {
    fields.startsAt = "Choose a full slot within the draft window.";
    return fields;
  }
  const endsAt = timeOf(minutes(startsAt) + draft.duration);
  const interviewer = state.setup.interviewers.find(({ id }) => id === interviewerId);
  if (!interviewer?.positionIds.includes(app.positionId)) {
    fields.interviewerId = "Choose an interviewer qualified for this position.";
  } else if (
    !availableFor(state, app.availabilityIds, startsAt, endsAt) ||
    !availableFor(state, interviewer.availabilityIds, startsAt, endsAt)
  ) {
    fields.startsAt = "Choose a time shared by the applicant and interviewer.";
  }
  const room = state.rooms.find(({ id }) => id === roomId);
  if (
    !state.setup.roomIds.includes(roomId) ||
    !room ||
    !availableFor(state, room.availabilityIds, startsAt, endsAt)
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

function firstAvailable(state, app, draft, assigned) {
  const qualified = state.setup.interviewers
    .filter((person) => person.positionIds.includes(app.positionId))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (!qualified.length) return { reason: "No qualified interviewer." };

  let shared = false;
  let roomFound = false;
  const roomIds = [...state.setup.roomIds].sort();
  const endLimit = minutes(draft.endsAt);
  for (
    let time = minutes(draft.startsAt);
    time + draft.duration <= endLimit;
    time += draft.duration
  ) {
    const startsAt = timeOf(time);
    const endsAt = timeOf(time + draft.duration);
    if (!availableFor(state, app.availabilityIds, startsAt, endsAt)) continue;
    for (const interviewer of qualified) {
      if (!availableFor(state, interviewer.availabilityIds, startsAt, endsAt)) continue;
      shared = true;
      for (const roomId of roomIds) {
        const room = state.rooms.find(({ id }) => id === roomId);
        if (!availableFor(state, room.availabilityIds, startsAt, endsAt)) continue;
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

export function generateDraft(state, settings) {
  const draft = { ...settings, saved: false, confirmed: false, assignments: new Map() };
  const assigned = [];
  for (const app of shortlist(state)) {
    const { candidate, reason } = firstAvailable(state, app, draft, assigned);
    if (candidate) assigned.push(candidate);
    draft.assignments.set(app.id, candidate ?? { reason });
  }
  return draft;
}

function makeRow(state, app, draft, positionNames) {
  const assignment = draft.assignments.get(app.id);
  const base = {
    applicationId: app.id,
    applicantName: app.student.name,
    positionId: app.positionId,
    positionTitle: positionNames.get(app.positionId),
    interviewerId: null,
    interviewerName: null,
    roomId: null,
    roomName: null,
    startsAt: null,
    endsAt: null,
    status: "Unassigned",
    reason: assignment?.reason ?? "No slot has been selected.",
    conflictWith: [],
  };
  if (!assignment?.startsAt) return base;
  if (Object.keys(assignmentErrors(state, app, draft, assignment)).length) {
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
    interviewerName: state.accounts.find(({ id }) => id === interviewerId).name,
    roomName: state.rooms.find(({ id }) => id === roomId).name,
    status: "Proposed",
    reason: null,
  };
}

function currentRows(state, draft) {
  const apps = shortlist(state);
  const positionNames = new Map(positions(state.published).map(({ id, title }) => [id, title]));
  const rows = apps.map((app) => makeRow(state, app, draft, positionNames));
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

export function scheduleView(state) {
  const draft = state.schedule;
  const { date, startsAt, endsAt, duration } = draft ?? state.setup;
  const status = draft ? (draft.confirmed ? "Confirmed" : "Draft") : "NotGenerated";
  const rows = draft ? currentRows(state, draft) : [];
  const counts = { proposed: 0, conflict: 0, unassigned: 0, total: rows.length };
  for (const row of rows) counts[row.status.toLowerCase()]++;
  return { date, startsAt, endsAt, duration, status, saved: draft?.saved ?? false, rows, counts };
}

export function confirmedRows(state) {
  return state.schedule?.confirmed ? state.schedule.confirmedRows : [];
}
