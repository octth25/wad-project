import { HttpError, invalid } from "../middleware/errors.mjs";
import {
  findConfirmedInterview,
  listConfirmedWithAssessments,
} from "../repositories/assessments.mjs";
import {
  findOutcome,
  publishResult,
  resultOutcomes,
  saveResultDraft,
} from "../repositories/results.mjs";

export async function listResults(db, state) {
  if (!state.locked) return [];
  const confirmed = await listConfirmedWithAssessments(db, state.id);
  const { rows } = await db.query(
    "SELECT id FROM applications WHERE campaign_id = $1 AND screening_status = $2",
    [state.id, "Shortlisted"],
  );
  const shortlisted = new Set(rows.map(({ id }) => id));
  const outcomes = await resultOutcomes(db, state.id);
  return confirmed
    .filter(({ applicationId }) => shortlisted.has(applicationId))
    .map((row) => ({
      ...row,
      decision: outcomes.get(row.applicationId)?.decision ?? null,
      publishedAt: outcomes.get(row.applicationId)?.publishedAt ?? null,
    }));
}

async function findResultApplication(db, state, id) {
  const {
    rows: [application],
  } = await db.query(
    "SELECT screening_status FROM applications WHERE campaign_id = $1 AND id = $2",
    [state.id, id],
  );
  if (!application)
    throw new HttpError(404, "APPLICATION_NOT_FOUND", "This application does not exist.");
  return application;
}

async function eligibleInterview(db, state, id, application) {
  if (application.screening_status !== "Shortlisted") {
    throw new HttpError(
      409,
      "APPLICATION_NOT_SHORTLISTED",
      "Only shortlisted applications can receive a final result.",
    );
  }
  const confirmed = state.locked ? await findConfirmedInterview(db, state.id, id) : null;
  if (!confirmed) {
    throw new HttpError(
      409,
      "SCHEDULE_NOT_CONFIRMED",
      "Confirm the interview for this application before entering results.",
    );
  }
  if (!confirmed.interview.assessment) {
    throw new HttpError(409, "ASSESSMENT_REQUIRED", "Wait for the interviewer's assessment.");
  }
  return confirmed.interview;
}

function resultView(interview, outcome) {
  return {
    applicationId: interview.applicationId,
    positionTitle: interview.positionTitle,
    applicantName: interview.applicantName,
    assessment: interview.assessment,
    decision: outcome.decision,
    publishedAt: outcome.publishedAt,
  };
}

// Callers hold the campaign lock for the entire eligibility/read/write transaction.
export async function recordResult(db, state, id, body) {
  const application = await findResultApplication(db, state, id);
  if (!["Pass", "Fail"].includes(body.decision)) invalid({ decision: "Choose Pass or Fail." });
  const interview = await eligibleInterview(db, state, id, application);
  const previous = await findOutcome(db, state.id, id);
  if (previous?.publishedAt)
    throw new HttpError(409, "RESULT_PUBLISHED", "This result has already been published.");
  const outcome = await saveResultDraft(db, state.id, id, body.decision);
  return resultView(interview, outcome);
}

export async function publishApplicationResult(db, state, id) {
  const application = await findResultApplication(db, state, id);
  const interview = await eligibleInterview(db, state, id, application);
  if (!(await findOutcome(db, state.id, id))) {
    throw new HttpError(
      409,
      "RESULT_NOT_RECORDED",
      "Record a decision for this application before publishing it.",
    );
  }
  // This single timestamp drives both Applicant projections and derived notifications.
  const outcome = await publishResult(db, state.id, id, state.now);
  return resultView(interview, outcome);
}
