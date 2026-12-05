import { fail, invalid, ok, requireUnlocked, route } from "../lib/http.mjs";
import {
  executive,
  markScheduleUnsaved,
  nextDay,
  phase,
  phaseInfo,
  positions,
} from "../lib/state.mjs";
import { isDate, isId, requiredText } from "../lib/validation.mjs";

function publicCampaign(state) {
  if (!state.published) return null;
  return {
    ...state.published,
    status: "Published",
    acceptingApplications: phase(state) === "Open",
  };
}

function validateId(fields, key, id, used) {
  if (!isId(id) || used.has(id))
    fields[key] = "Use a unique ID of 1–40 lowercase letters, digits or hyphens.";
  used.add(id);
}

function validatePositions(fields, rows, prefix, ids) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 30) {
    fields[prefix] = "Add 1–30 positions.";
    return;
  }
  rows.forEach((row, index) => {
    const field = `${prefix}.${index}.`;
    validateId(fields, field + "id", row?.id, ids);
    requiredText(fields, row, "title", 120, field);
    requiredText(fields, row, "description", 2000, field);
    requiredText(fields, row, "requirements", 2000, field);
    if (!Number.isInteger(row?.quota) || row.quota < 1 || row.quota > 500)
      fields[field + "quota"] = "Use a whole number from 1 to 500.";
  });
}

function validateDraft(body) {
  const fields = {};
  requiredText(fields, body, "title", 120);
  requiredText(fields, body, "description", 2000);
  requiredText(fields, body, "instructions", 2000);
  if (!isDate(body.opensOn)) fields.opensOn = "Use a valid opening date.";
  if (!isDate(body.closesOn)) fields.closesOn = "Use a valid closing date.";
  else if (isDate(body.opensOn) && body.opensOn > body.closesOn)
    fields.closesOn = "Close on or after the opening date.";
  if (
    !Array.isArray(body.departments) ||
    !body.departments.length ||
    body.departments.length > 30
  ) {
    fields.departments = "Add 1–30 departments.";
  } else {
    const departmentIds = new Set();
    const positionIds = new Set();
    body.departments.forEach((department, index) => {
      const prefix = `departments.${index}.`;
      validateId(fields, prefix + "id", department?.id, departmentIds);
      requiredText(fields, department, "name", 120, prefix);
      validatePositions(fields, department?.positions, prefix + "positions", positionIds);
    });
  }
  invalid(fields);
}

function saveDraft({ state, body }) {
  requireUnlocked(state);
  validateDraft(body);
  const { id, club } = state.campaignIdentity;
  const { title, description, instructions, opensOn, closesOn, departments } = body;
  state.draft = {
    id,
    club,
    title: title.trim(),
    description: description.trim(),
    instructions: instructions.trim(),
    opensOn,
    closesOn,
    departments: departments.map(({ id, name, positions }) => ({
      id,
      name: name.trim(),
      positions: positions.map(({ id, title, description, requirements, quota }) => ({
        id,
        title: title.trim(),
        description: description.trim(),
        requirements: requirements.trim(),
        quota,
      })),
    })),
    status: "Draft",
  };
  return ok({ draft: state.draft });
}

function publish({ state }) {
  requireUnlocked(state);
  if (!state.draft) fail(409, "NO_DRAFT", "Save a campaign draft before publishing.");
  const { status, ...draft } = state.draft;
  if (draft.closesOn >= state.setup.date)
    invalid({ closesOn: "Close applications before the interview date." });

  if (
    phase(state) === "Closed" &&
    (draft.opensOn !== state.published.opensOn || draft.closesOn !== state.published.closesOn)
  ) {
    fail(409, "CAMPAIGN_IN_USE", "Application dates cannot change after the campaign closes.");
  }
  const before = new Map(positions(state.published).map((item) => [item.id, item.departmentId]));
  const after = new Map(positions(draft).map((item) => [item.id, item.departmentId]));
  for (const app of state.applications) {
    const submittedOn = app.submittedAt.slice(0, 10);
    if (
      after.get(app.positionId) !== before.get(app.positionId) ||
      submittedOn < draft.opensOn ||
      submittedOn > draft.closesOn
    ) {
      fail(
        409,
        "CAMPAIGN_IN_USE",
        "Preserve submitted positions and the dates of existing submissions.",
      );
    }
  }
  for (const entry of state.setup.interviewers) {
    entry.positionIds = entry.positionIds.filter((id) => after.has(id));
  }
  state.published = draft;
  state.draft = null;
  markScheduleUnsaved(state);
  return ok({ campaign: publicCampaign(state) });
}

function advance({ state }) {
  const { phase: current, canAdvance } = phaseInfo(state);
  if (!canAdvance) fail(409, "DEMO_PHASE_BLOCKED", "No demo transition is available.");
  const dates = {
    Upcoming: state.published.opensOn,
    Open: nextDay(state.published.closesOn),
    Closed: state.schedule && nextDay(state.schedule.date),
  };
  state.clock = `${dates[current]}T00:00:00+07:00`;
  return ok(phaseInfo(state));
}

export const routes = [
  route("GET", "/campaign/public", null, ({ state }) => {
    const campaign = publicCampaign(state);
    if (!campaign) fail(404, "CAMPAIGN_NOT_PUBLISHED", "There is no published campaign.");
    return ok({ campaign });
  }),
  route("GET", "/campaign", executive, ({ state }) =>
    ok({
      published: publicCampaign(state),
      draft: state.draft,
      ...phaseInfo(state),
      club: state.campaignIdentity.club,
      interviewDate: state.setup.date,
      locked: state.schedule?.confirmed === true,
    }),
  ),
  route("PUT", "/campaign/draft", executive, saveDraft),
  route("POST", "/campaign/publish", executive, publish),
  route("POST", "/demo/advance", executive, advance),
];
