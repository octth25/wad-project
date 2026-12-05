import { download, fail, invalid, ok, route } from "../lib/http.mjs";
import { confirmedRows } from "../lib/schedule.mjs";
import { applicant, phase, positions } from "../lib/state.mjs";
import { isText, knownIds, requiredText } from "../lib/validation.mjs";

const maxPdfBytes = 5 * 1024 * 1024;
const maxEncodedLength = 4 * Math.ceil(maxPdfBytes / 3);
const applicationRoles = ["Executive", "Applicant"];
const cvRoles = [...applicationRoles, "Interviewer"];

export function applicationById(state, id) {
  const app = state.applications.find((application) => application.id === id);
  if (!app) fail(404, "APPLICATION_NOT_FOUND", "This application does not exist.");
  return app;
}

export function cvDetails({ name, mediaType, bytes }) {
  return { name, mediaType, size: bytes.length };
}

export function applicationView(state, app, isExecutive = false) {
  const currentPosition = positions(state.published).find(({ id }) => id === app.positionId);
  const row = confirmedRows(state).find(({ applicationId }) => applicationId === app.id);
  const outcome = state.results.get(app.id);
  const interview = row
    ? {
        date: state.schedule.date,
        startsAt: row.startsAt,
        endsAt: row.endsAt,
        roomId: row.roomId,
        roomName: row.roomName,
      }
    : null;
  const view = {
    id: app.id,
    positionId: app.positionId,
    positionTitle: currentPosition.title,
    student: app.student,
    submittedAt: app.submittedAt,
    motivation: app.motivation,
    availabilityIds: app.availabilityIds,
    cv: cvDetails(app.cv),
    screeningStatus: app.screeningStatus,
    interview,
    result: outcome?.publishedAt ? outcome.decision : null,
  };
  if (isExecutive) view.internalNote = app.internalNote;
  return view;
}

function checkAccess(state, user, app, allowAssigned = false) {
  if (user.role === "Executive" || user.id === app.applicantId) return;
  if (
    allowAssigned &&
    user.role === "Interviewer" &&
    confirmedRows(state).some(
      (row) => row.applicationId === app.id && row.interviewerId === user.id,
    )
  )
    return;
  fail(403, "FORBIDDEN", "This record is outside your assigned applications.");
}

function decodeCv(cv, fields) {
  if (
    !isText(cv?.name, 120) ||
    // eslint-disable-next-line no-control-regex -- Reject ASCII control characters in CV filenames.
    /[\\/\u0000-\u001f\u007f\uD800-\uDFFF]/u.test(cv.name) ||
    !/\.pdf$/i.test(cv.name.trim())
  ) {
    fields["cv.name"] = "Use a PDF filename up to 120 characters.";
  }
  if (cv?.mediaType !== "application/pdf") fields["cv.mediaType"] = "Upload a PDF.";
  const { base64 } = cv ?? {};
  if (typeof base64 !== "string" || base64.length < 8 || base64.length > maxEncodedLength) {
    fields["cv.base64"] = "Upload a PDF up to 5 MiB.";
    return null;
  }
  const bytes = Buffer.from(base64, "base64");
  if (
    bytes.length > maxPdfBytes ||
    bytes.toString("base64") !== base64 ||
    bytes.subarray(0, 5).toString("ascii") !== "%PDF-" ||
    !bytes.subarray(-1024).includes("%%EOF")
  ) {
    fields["cv.base64"] = "Upload valid base64 PDF data up to 5 MiB.";
  }
  return bytes;
}

function newApplication({ state, user, body }) {
  if (!state.published) fail(404, "CAMPAIGN_NOT_PUBLISHED", "There is no published campaign.");
  if (!isText(body.positionId, 40)) invalid({ positionId: "Choose a campaign position." });
  const position = positions(state.published).find(({ id }) => id === body.positionId);
  if (!position) fail(404, "POSITION_NOT_FOUND", "This position does not exist.");
  const existing = state.applications.find(
    (app) => app.applicantId === user.id && app.positionId === position.id,
  );
  if (existing) return ok({ application: applicationView(state, existing), existing: true });
  if (phase(state) !== "Open")
    fail(409, "APPLICATIONS_NOT_OPEN", "This campaign is not accepting new applications.");

  const { student, motivation, availabilityIds, cv } = body;
  const fields = {};
  requiredText(fields, student, "name", 120, "student.");
  requiredText(fields, student, "studentId", 30, "student.");
  if (typeof student?.email !== "string" || student.email.trim().toLowerCase() !== user.email) {
    fields["student.email"] = "Use the signed-in email address.";
  }
  if (
    typeof motivation !== "string" ||
    !motivation.trim() ||
    motivation.trim().split(/\s+/u).length > 300
  ) {
    fields.motivation = "Enter a motivation statement of 1–300 words.";
  }
  if (
    !knownIds(
      availabilityIds,
      state.windows.map(({ id }) => id),
      { min: 1 },
    )
  ) {
    fields.availabilityIds = "Choose one or more distinct club windows.";
  }
  const bytes = decodeCv(cv, fields);
  invalid(fields);
  const app = {
    id: `A${String(state.nextApplication++).padStart(2, "0")}`,
    applicantId: user.id,
    positionId: position.id,
    student: { name: student.name.trim(), studentId: student.studentId.trim(), email: user.email },
    motivation: motivation.trim(),
    availabilityIds,
    cv: { name: cv.name.trim(), mediaType: cv.mediaType, bytes },
    submittedAt: state.clock,
    screeningStatus: "Pending",
    internalNote: "",
  };
  state.applications.push(app);
  return ok({ application: applicationView(state, app), existing: false }, 201);
}

export const routes = [
  route("GET", "/application-options", applicant, ({ state }) => {
    if (!state.published) fail(404, "CAMPAIGN_NOT_PUBLISHED", "There is no published campaign.");
    return ok({ campaignId: state.published.id, date: state.setup.date, windows: state.windows });
  }),
  route("POST", "/applications", applicant, newApplication),
  route("GET", "/applications/mine", applicant, ({ state, user }) =>
    ok({
      applications: state.applications
        .filter(({ applicantId }) => applicantId === user.id)
        .map((app) => applicationView(state, app)),
    }),
  ),
  route("GET", "/applications/:id", applicationRoles, ({ state, user, params }) => {
    const app = applicationById(state, params.id);
    checkAccess(state, user, app);
    return ok({ application: applicationView(state, app, user.role === "Executive") });
  }),
  route("GET", "/applications/:id/cv", cvRoles, ({ state, user, params }) => {
    const app = applicationById(state, params.id);
    checkAccess(state, user, app, true);
    return download(app.cv.bytes, app.cv.mediaType, app.cv.name);
  }),
];
