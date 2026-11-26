import { fail, invalid, ok, route } from "../lib/http.mjs";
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

function record({ state, params, body }) {
  const app = applicationById(state, params.id);
  if (!state.schedule?.confirmed) fail(409, "SCHEDULE_NOT_CONFIRMED", "Confirm the schedule before entering results.");
  if (state.results.get(app.id)?.publishedAt) fail(409, "RESULT_PUBLISHED", "This result has already been published.");
  if (!["Pass", "Fail"].includes(body.decision)) invalid({ decision: "Choose Pass or Fail." });
  if (app.screeningStatus === "Rejected" && body.decision !== "Fail") {
    invalid({ decision: "A screening-rejected application can only receive Fail." });
  }
  if (app.screeningStatus === "Shortlisted" && !state.assessments.has(app.id)) {
    fail(409, "ASSESSMENT_REQUIRED", "Wait for the interviewer's assessment.");
  }
  state.results.set(app.id, { decision: body.decision, publishedAt: null });
  return ok({ result: resultView(state, app) });
}

function publish({ state }) {
  const pending = state.applications.filter((app) => {
    const outcome = state.results.get(app.id);
    return outcome && !outcome.publishedAt;
  });
  if (!pending.length) fail(409, "NO_RESULTS_TO_PUBLISH", "There are no unpublished results.");
  for (const app of pending) state.results.get(app.id).publishedAt = state.clock;
  return ok({ results: pending.map((app) => resultView(state, app)) });
}

function notifications({ state, user }) {
  const notifications = [];
  for (const app of state.applications) {
    const outcome = state.results.get(app.id);
    if (app.applicantId === user.id && outcome?.publishedAt) {
      notifications.push({
        id: `N-${app.id}`, applicationId: app.id, positionTitle: positionTitle(state, app),
        result: outcome.decision, publishedAt: outcome.publishedAt,
      });
    }
  }
  notifications.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return ok({ notifications });
}

export const routes = [
  route("GET", "/results", executive, ({ state }) => ok({
    results: state.schedule?.confirmed ? state.applications.map((app) => resultView(state, app)) : [],
  })),
  route("PUT", "/results/:id", executive, record),
  route("POST", "/results/publish", executive, publish),
  route("GET", "/notifications", applicant, notifications),
];
