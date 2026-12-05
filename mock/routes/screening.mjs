import { csv, invalid, ok, requireUnlocked, route } from "../lib/http.mjs";
import { executive, markScheduleUnsaved } from "../lib/state.mjs";
import { applicationById, applicationView } from "./applications.mjs";

const idOrder = (a, b) => a.id.localeCompare(b.id, "en", { numeric: true });
const sorters = new Map([
  ["id-asc", idOrder],
  ["submitted-asc", (a, b) => a.submittedAt.localeCompare(b.submittedAt) || idOrder(a, b)],
  ["submitted-desc", (a, b) => b.submittedAt.localeCompare(a.submittedAt) || idOrder(a, b)],
  ["name-asc", (a, b) => a.student.name.localeCompare(b.student.name, "vi") || idOrder(a, b)],
  ["name-desc", (a, b) => b.student.name.localeCompare(a.student.name, "vi") || idOrder(a, b)],
]);
const statuses = ["Pending", "Shortlisted", "Rejected"];

function positive(raw, fallback) {
  if (raw === null) return fallback;
  if (!/^\d+$/.test(raw)) return NaN;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : NaN;
}

function queryRows(state, query, paged) {
  const q = (query.get("q") ?? "").trim().toLowerCase();
  const status = query.get("status");
  const sorter = sorters.get(query.get("sort") ?? "submitted-desc");
  const page = paged ? positive(query.get("page"), 1) : 1;
  const pageSize = paged ? positive(query.get("pageSize"), 20) : 20;

  const fields = {};
  if (q.length > 120) fields.q = "Use at most 120 characters.";
  if (status !== null && !statuses.includes(status))
    fields.status = "Use Pending, Shortlisted or Rejected.";
  if (!sorter) fields.sort = "Choose a supported sort.";
  if (!Number.isFinite(page)) fields.page = "Use a positive whole number.";
  if (!Number.isFinite(pageSize) || pageSize > 100)
    fields.pageSize = "Use a whole number from 1 to 100.";
  invalid(fields);

  const all = state.applications.map((app) => applicationView(state, app, true));
  const matching = all.filter(
    (app) =>
      (!status || app.screeningStatus === status) &&
      (!q ||
        [app.id, app.student.name, app.positionTitle].some((value) =>
          value.toLowerCase().includes(q),
        )),
  );
  matching.sort(sorter);
  return { matching, page, pageSize };
}

function list({ state, query }) {
  const { matching, page, pageSize } = queryRows(state, query, true);
  const stats = {
    applications: state.applications.length,
    applicants: new Set(state.applications.map(({ applicantId }) => applicantId)).size,
    pending: 0,
    shortlisted: 0,
    rejected: 0,
  };
  for (const app of state.applications) stats[app.screeningStatus.toLowerCase()]++;
  const offset = (page - 1) * pageSize;
  return ok({
    applications: matching.slice(offset, offset + pageSize),
    stats,
    total: matching.length,
    page,
    pageSize,
  });
}

function update({ state, params, body }) {
  requireUnlocked(state);
  const app = applicationById(state, params.id);
  const { decision, internalNote } = body;
  const fields = {};
  if (decision === undefined && internalNote === undefined)
    fields.body = "Provide a decision or an internal note.";
  if (decision !== undefined && !["Shortlisted", "Rejected"].includes(decision))
    fields.decision = "Choose Shortlisted or Rejected.";
  if (
    internalNote !== undefined &&
    (typeof internalNote !== "string" || internalNote.length > 2000)
  ) {
    fields.internalNote = "Use at most 2000 characters.";
  }
  invalid(fields);
  if (decision !== undefined && app.screeningStatus !== decision) {
    app.screeningStatus = decision;
    if (decision === "Rejected") state.schedule?.assignments.delete(app.id);
    markScheduleUnsaved(state);
  }
  if (internalNote !== undefined) app.internalNote = internalNote;
  return ok({ application: applicationView(state, app, true) });
}

function exportScreening({ state, query }) {
  const { matching } = queryRows(state, query, false);
  return csv(
    ["Application ID", "Applicant", "Position", "Submitted At", "Screening Status"],
    matching.map((app) => [
      app.id,
      app.student.name,
      app.positionTitle,
      app.submittedAt,
      app.screeningStatus,
    ]),
    "clubflow-screening.csv",
  );
}

export const routes = [
  route("GET", "/screening", executive, list),
  route("PATCH", "/screening/:id", executive, update),
  route("GET", "/screening/export", executive, exportScreening),
];
