import { HttpError, invalid } from "../middleware/errors.mjs";
import { requiredText } from "../validation.mjs";
import {
  findConfirmedInterview,
  insertAssessment,
  listInterviewerConfirmedInterviews,
} from "../repositories/assessments.mjs";

export {
  confirmedInterviewProjections,
  isAssignedConfirmedInterviewer,
  listConfirmedWithAssessments,
} from "../repositories/assessments.mjs";

export async function listMyInterviews(db, state, user) {
  return listInterviewerConfirmedInterviews(db, state.id, user.id);
}

export async function getAssignedInterview(db, state, user, applicationId) {
  const record = await findConfirmedInterview(db, state.id, applicationId);
  if (!record) {
    throw new HttpError(404, "INTERVIEW_NOT_FOUND", "This confirmed interview does not exist.");
  }
  if (record.interviewerId !== user.id) {
    throw new HttpError(403, "FORBIDDEN", "This interview is assigned to someone else.");
  }
  return record.interview;
}

export async function submitAssessment(db, state, user, applicationId, body) {
  const record = await findConfirmedInterview(db, state.id, applicationId);
  if (!record) {
    throw new HttpError(404, "INTERVIEW_NOT_FOUND", "This confirmed interview does not exist.");
  }
  if (record.interviewerId !== user.id) {
    throw new HttpError(403, "FORBIDDEN", "This interview is assigned to someone else.");
  }
  if (record.interview.assessment !== null) {
    throw new HttpError(409, "ASSESSMENT_EXISTS", "An assessment has already been submitted.");
  }

  const endsAt = `${record.interview.date}T${record.interview.endsAt}:00+07:00`;
  if (Date.parse(state.now) < Date.parse(endsAt)) {
    throw new HttpError(409, "INTERVIEW_NOT_FINISHED", "Wait until the interview has finished.");
  }

  const fields = {};
  if (!Number.isInteger(body.score) || body.score < 1 || body.score > 5) {
    fields.score = "Use a whole number from 1 to 5.";
  }
  requiredText(fields, body, "feedback", 2000);
  invalid(fields);

  try {
    await insertAssessment(db, {
      applicationId: record.interview.applicationId,
      interviewerId: user.id,
      score: body.score,
      feedback: body.feedback.trim(),
      submittedAt: state.now,
    });
  } catch (error) {
    if (error.code === "23505") {
      throw new HttpError(409, "ASSESSMENT_EXISTS", "An assessment has already been submitted.");
    }
    throw error;
  }

  const updated = await findConfirmedInterview(db, state.id, applicationId);
  return updated.interview;
}
