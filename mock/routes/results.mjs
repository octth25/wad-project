import { fail, invalid, ok, route } from "../lib/http.mjs";
import { confirmedRows } from "../lib/schedule.mjs";
import { applicant, executive, positions } from "../lib/state.mjs";
import { applicationById } from "./applications.mjs";

function positionTitle(state, app) {
  return positions(state.published).find(({ id }) => id === app.positionId).title;
}

function resultView(state, app) {
  const result = state.results.get(app.id);
  return {
    applicationId: app.id,
    positionTitle: positionTitle(state, app),
    applicantName: app.student.name,
    assessment: state.assessments.get(app.id) ?? null,
    decision: result?.decision ?? null,
    publishedAt: result?.publishedAt ?? null,
  };
}

function eligibleApplication(state, id) {
  const app = applicationById(state, id);
  if (app.screeningStatus !== "Shortlisted") {
    fail(
      409,
      "APPLICATION_NOT_SHORTLISTED",
      "Only shortlisted applications can receive a final result.",
    );
  }
  if (!confirmedRows(state).some(({ applicationId }) => applicationId === id)) {
    fail(
      409,
      "SCHEDULE_NOT_CONFIRMED",
      "Confirm the interview for this application before entering results.",
    );
  }
  if (!state.assessments.has(id)) {
    fail(409, "ASSESSMENT_REQUIRED", "Wait for the interviewer's assessment.");
  }
  return app;
}

function list({ state }) {
  const confirmedIds = new Set(confirmedRows(state).map(({ applicationId }) => applicationId));
  const results = state.applications
    .filter((app) => app.screeningStatus === "Shortlisted" && confirmedIds.has(app.id))
    .map((app) => resultView(state, app));
  return ok({ results });
}

function record({ state, params, body }) {
  const app = eligibleApplication(state, params.id);
  if (state.results.get(app.id)?.publishedAt)
    fail(409, "RESULT_PUBLISHED", "This result has already been published.");
  if (!["Pass", "Fail"].includes(body.decision)) invalid({ decision: "Choose Pass or Fail." });
  state.results.set(app.id, { decision: body.decision, publishedAt: null });
  return ok({ result: resultView(state, app) });
}

function publish({ state, params }) {
  const app = eligibleApplication(state, params.id);
  const outcome = state.results.get(app.id);
  if (!outcome)
    fail(
      409,
      "RESULT_NOT_RECORDED",
      "Record a decision for this application before publishing it.",
    );
  // Notifications use this same timestamp, so one synchronous write exposes both views.
  outcome.publishedAt ??= state.clock;
  return ok({ result: resultView(state, app) });
}

function notifications({ state, user }) {
  const notifications = [];
  for (const app of state.applications) {
    const outcome = state.results.get(app.id);
    if (app.applicantId === user.id && outcome?.publishedAt) {
      notifications.push({
        id: `N-${app.id}`,
        applicationId: app.id,
        positionTitle: positionTitle(state, app),
        result: outcome.decision,
        publishedAt: outcome.publishedAt,
      });
    }
  }
  notifications.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return ok({ notifications });
}

export const routes = [
  route("GET", "/results", executive, list),
  route("PUT", "/results/:id", executive, record),
  route("POST", "/applications/:id/result/publish", executive, publish),
  route("GET", "/notifications", applicant, notifications),
];
