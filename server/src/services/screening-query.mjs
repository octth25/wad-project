import { invalid } from "../middleware/errors.mjs";
import { screeningApplications } from "./application-records.mjs";

const idOrder = (a, b) => a.id.localeCompare(b.id, "en", { numeric: true });
const sorters = new Map([
  ["id-asc", idOrder],
  ["submitted-asc", (a, b) => a.submittedAt.localeCompare(b.submittedAt) || idOrder(a, b)],
  ["submitted-desc", (a, b) => b.submittedAt.localeCompare(a.submittedAt) || idOrder(a, b)],
  ["name-asc", (a, b) => a.student.name.localeCompare(b.student.name, "vi") || idOrder(a, b)],
  ["name-desc", (a, b) => b.student.name.localeCompare(a.student.name, "vi") || idOrder(a, b)],
]);

function positive(raw, fallback) {
  if (raw === undefined) return fallback;
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return NaN;
  const value = Number(raw);
  return Number.isSafeInteger(value) && value > 0 ? value : NaN;
}

export async function screeningSelection(db, state, query, paged = true) {
  const fields = {};
  const rawSearch = query.q ?? "";
  const q = typeof rawSearch === "string" ? rawSearch.trim().toLowerCase() : "";
  const status = query.status;
  const sort = query.sort === undefined ? "submitted-desc" : query.sort;
  const sorter = typeof sort === "string" ? sorters.get(sort) : undefined;
  const page = paged ? positive(query.page, 1) : 1;
  const pageSize = paged ? positive(query.pageSize, 20) : 20;
  if (typeof rawSearch !== "string" || q.length > 120) fields.q = "Use at most 120 characters.";
  if (status !== undefined && !["Pending", "Shortlisted", "Rejected"].includes(status)) {
    fields.status = "Use Pending, Shortlisted or Rejected.";
  }
  if (!sorter) fields.sort = "Choose a supported sort.";
  if (!Number.isFinite(page)) fields.page = "Use a positive whole number.";
  if (!Number.isFinite(pageSize) || pageSize > 100)
    fields.pageSize = "Use a whole number from 1 to 100.";
  invalid(fields);

  const { applications, stats } = await screeningApplications(db, state);
  const matching = applications.filter(
    (app) =>
      (!status || app.screeningStatus === status) &&
      (!q ||
        [app.id, app.student.name, app.positionTitle].some((text) =>
          text.toLowerCase().includes(q),
        )),
  );
  matching.sort(sorter);
  return { matching, stats, page, pageSize };
}

function csvCell(value) {
  let text = String(value ?? "");
  if (/^\s*[=+\-@]/u.test(text) || /^[\t\r\n]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}

export function screeningCsv(applications) {
  const rows = [
    ["Application ID", "Applicant", "Position", "Submitted At", "Screening Status"],
    ...applications.map((app) => [
      app.id,
      app.student.name,
      app.positionTitle,
      app.submittedAt,
      app.screeningStatus,
    ]),
  ];
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}
