import { fail, invalid, ok, route } from "../lib/http.mjs";
import { confirmedRows } from "../lib/schedule.mjs";
import { interviewer } from "../lib/state.mjs";
import { requiredText } from "../lib/validation.mjs";
import { applicationById, cvDetails } from "./applications.mjs";

function interviewView(state, row) {
  const app = applicationById(state, row.applicationId);
  const {
    applicationId,
    positionId,
    positionTitle,
    applicantName,
    startsAt,
    endsAt,
    roomId,
    roomName,
  } = row;
  return {
    id: applicationId,
    applicationId,
    positionId,
    positionTitle,
    applicantName,
    date: state.schedule.date,
    startsAt,
    endsAt,
    roomId,
    roomName,
    cv: cvDetails(app.cv),
    assessment: state.assessments.get(applicationId) ?? null,
  };
}

function assignedTo(state, user, id) {
  const row = confirmedRows(state).find(({ applicationId }) => applicationId === id);
  if (!row) fail(404, "INTERVIEW_NOT_FOUND", "This confirmed interview does not exist.");
  if (row.interviewerId !== user.id)
    fail(403, "FORBIDDEN", "This interview is assigned to someone else.");
  return row;
}

function submit({ state, user, params, body }) {
  const row = assignedTo(state, user, params.id);
  if (state.assessments.has(row.applicationId))
    fail(409, "ASSESSMENT_EXISTS", "An assessment has already been submitted.");
  const endsAt = `${state.schedule.date}T${row.endsAt}:00+07:00`;
  if (Date.parse(state.clock) < Date.parse(endsAt))
    fail(409, "INTERVIEW_NOT_FINISHED", "Wait until the interview has finished.");
  const fields = {};
  if (!Number.isInteger(body.score) || body.score < 1 || body.score > 5)
    fields.score = "Use a whole number from 1 to 5.";
  requiredText(fields, body, "feedback", 2000);
  invalid(fields);
  state.assessments.set(row.applicationId, {
    score: body.score,
    feedback: body.feedback.trim(),
    submittedAt: state.clock,
  });
  return ok({ interview: interviewView(state, row) }, 201);
}

export const routes = [
  route("GET", "/interviews/mine", interviewer, ({ state, user }) =>
    ok({
      interviews: confirmedRows(state)
        .filter(({ interviewerId }) => interviewerId === user.id)
        .sort((a, b) => a.startsAt.localeCompare(b.startsAt))
        .map((row) => interviewView(state, row)),
    }),
  ),
  route("GET", "/interviews/:id", interviewer, ({ state, user, params }) =>
    ok({
      interview: interviewView(state, assignedTo(state, user, params.id)),
    }),
  ),
  route("POST", "/interviews/:id/assessment", interviewer, submit),
];
