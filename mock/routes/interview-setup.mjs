import { fail, invalid, ok, requireUnlocked, route } from "../lib/http.mjs";
import { executive, markScheduleUnsaved, positions } from "../lib/state.mjs";
import { isDate, isTime, knownIds, minutes } from "../lib/validation.mjs";

function catalog(state) {
  return {
    windows: state.windows,
    rooms: state.rooms,
    interviewers: state.accounts
      .filter(({ role }) => role === "Interviewer")
      .map(({ id, name }) => ({ id, name })),
  };
}

function validateInterviewers(fields, value, state) {
  const known = catalog(state).interviewers.map(({ id }) => id);
  if (!Array.isArray(value) || value.length > known.length) {
    fields.interviewers = "Choose from the available interviewers.";
    return;
  }
  const selected = new Set();
  const positionIds = positions(state.published).map(({ id }) => id);
  const availabilityIds = state.windows.map(({ id }) => id);
  value.forEach((entry, index) => {
    const prefix = `interviewers.${index}.`;
    if (!known.includes(entry?.id) || selected.has(entry.id))
      fields[prefix + "id"] = "Choose a distinct known interviewer.";
    selected.add(entry?.id);
    if (!knownIds(entry?.positionIds, positionIds))
      fields[prefix + "positionIds"] = "Choose distinct campaign positions.";
    if (!knownIds(entry?.availabilityIds, availabilityIds))
      fields[prefix + "availabilityIds"] = "Choose distinct club windows.";
  });
}

function replaceSetup({ state, body }) {
  requireUnlocked(state);
  if (!state.published)
    fail(409, "CAMPAIGN_NOT_PUBLISHED", "Publish a campaign before configuring interviews.");
  const fields = {};
  const { date, startsAt, endsAt, duration, interviewers, roomIds } = body;
  if (!isDate(date) || date <= state.published.closesOn || date < state.clock.slice(0, 10)) {
    fields.date =
      "Use an interview date after applications close and on or after the current date.";
  }
  if (![15, 20, 30].includes(duration)) fields.duration = "Choose 15, 20 or 30 minutes.";
  if (!isTime(startsAt)) fields.startsAt = "Use a valid HH:mm start time.";
  if (
    !isTime(endsAt) ||
    (isTime(startsAt) && minutes(endsAt) - minutes(startsAt) < (fields.duration ? 1 : duration))
  ) {
    fields.endsAt = "Leave time for at least one full interview.";
  }
  validateInterviewers(fields, interviewers, state);
  if (
    !knownIds(
      roomIds,
      state.rooms.map(({ id }) => id),
    )
  )
    fields.roomIds = "Choose distinct existing rooms.";
  invalid(fields);
  state.setup = {
    date,
    startsAt,
    endsAt,
    duration,
    roomIds,
    interviewers: interviewers.map(({ id, positionIds, availabilityIds }) => ({
      id,
      positionIds,
      availabilityIds,
    })),
  };
  markScheduleUnsaved(state);
  return ok({ setup: state.setup, catalog: catalog(state) });
}

export const routes = [
  route("GET", "/interview-setup", executive, ({ state }) =>
    ok({ setup: state.setup, catalog: catalog(state) }),
  ),
  route("PUT", "/interview-setup", executive, replaceSetup),
];
