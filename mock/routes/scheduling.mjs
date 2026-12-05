import { csv, fail, invalid, ok, requireUnlocked, route } from "../lib/http.mjs";
import {
  assignmentErrors,
  generateDraft,
  scheduleView,
  shortlist,
  windowErrors,
} from "../lib/schedule.mjs";
import { executive, phase } from "../lib/state.mjs";

function reply(state) {
  return ok({ schedule: scheduleView(state) });
}

function requireDraft(state) {
  requireUnlocked(state);
  if (!state.schedule) fail(409, "NO_DRAFT", "Generate an interview draft first.");
}

function generate({ state, body }) {
  requireUnlocked(state);
  const { date, startsAt, endsAt, duration } = body;
  const settings = { date, startsAt, endsAt, duration };
  invalid(windowErrors(settings, state.setup));
  if (!shortlist(state).length) fail(409, "NO_SHORTLIST", "Shortlist at least one application.");
  state.schedule = generateDraft(state, settings);
  return reply(state);
}

function assign({ state, params, body }) {
  requireDraft(state);
  const app = shortlist(state).find(({ id }) => id === params.id);
  if (!app) fail(404, "NOT_SHORTLISTED", "This application is not on the shortlist.");
  if (body.assignment === null) {
    state.schedule.assignments.delete(app.id);
  } else {
    const { interviewerId, roomId, startsAt } = body;
    const assignment = { interviewerId, roomId, startsAt };
    invalid(assignmentErrors(state, app, state.schedule, assignment));
    state.schedule.assignments.set(app.id, assignment);
  }
  state.schedule.saved = false;
  return reply(state);
}

function save({ state }) {
  requireDraft(state);
  state.schedule.saved = true;
  return reply(state);
}

function confirmationBlocked(message, applicationIds = []) {
  fail(409, "CONFIRMATION_BLOCKED", message, { applicationIds });
}

function confirm({ state }) {
  requireUnlocked(state);
  if (phase(state) !== "Closed")
    confirmationBlocked("Applications must be closed before confirmation.");
  const pending = state.applications
    .filter(({ screeningStatus }) => screeningStatus === "Pending")
    .map(({ id }) => id);
  if (pending.length) confirmationBlocked("Review every application before confirmation.", pending);
  const eligible = shortlist(state);
  if (!eligible.length) confirmationBlocked("Shortlist at least one application.");
  if (!state.schedule)
    confirmationBlocked(
      "Generate an interview draft.",
      eligible.map(({ id }) => id),
    );
  const { rows } = scheduleView(state);
  const blocked = rows
    .filter(({ status }) => status !== "Proposed")
    .map(({ applicationId }) => applicationId);
  if (blocked.length)
    confirmationBlocked("Resolve the unassigned or conflicting interviews.", blocked);
  if (!state.schedule.saved) confirmationBlocked("Save the draft before confirmation.");
  state.schedule.confirmedRows = rows;
  state.schedule.confirmed = true;
  return reply(state);
}

function exportSchedule({ state }) {
  return csv(
    [
      "Application ID",
      "Applicant",
      "Position",
      "Interviewer",
      "Room",
      "Start",
      "End",
      "Status",
      "Reason",
    ],
    scheduleView(state).rows.map((row) => [
      row.applicationId,
      row.applicantName,
      row.positionTitle,
      row.interviewerName,
      row.roomName,
      row.startsAt,
      row.endsAt,
      row.status,
      row.reason,
    ]),
    "clubflow-schedule.csv",
  );
}

export const routes = [
  route("GET", "/schedule", executive, ({ state }) => reply(state)),
  route("POST", "/schedule/generate", executive, generate),
  route("PUT", "/schedule/assignments/:id", executive, assign),
  route("POST", "/schedule/save", executive, save),
  route("POST", "/schedule/confirm", executive, confirm),
  route("GET", "/schedule/export", executive, exportSchedule),
];
