import { campaignId } from "./campaign-state.mjs";
import { HttpError } from "../middleware/errors.mjs";
import { confirmedInterviewProjections } from "../repositories/assessments.mjs";
import { publishedApplicationResults } from "../repositories/results.mjs";

const applicationSelect = `SELECT a.*, c.name AS cv_name, c.media_type, c.size
  FROM applications a JOIN application_cvs c ON c.application_id = a.id
  WHERE a.campaign_id = $1`;

export async function listSubmissions(db) {
  const { rows } = await db.query(
    'SELECT position_id AS "positionId", submitted_at AS "submittedAt" FROM applications WHERE campaign_id = $1',
    [campaignId],
  );
  return rows;
}

export async function applicantApplications(db, state, applicantId) {
  const { rows } = await db.query(
    `
    SELECT a.id, a.position_id, a.student_name, a.student_id, a.student_email, a.submitted_at,
      a.motivation, a.availability_ids, a.screening_status, c.name AS cv_name, c.media_type, c.size
    FROM applications a JOIN application_cvs c ON c.application_id = a.id
    WHERE a.campaign_id = $1 AND a.applicant_id = $2
    ORDER BY a.id`,
    [state.id, applicantId],
  );
  return projectApplications(db, state, rows);
}

function positionTitles(state) {
  return new Map(
    state.published?.departments.flatMap(({ positions }) =>
      positions.map(({ id, title }) => [id, title]),
    ) ?? [],
  );
}

function projectApplication(row, titles) {
  if (!titles.has(row.position_id))
    throw new Error("Application position is absent from its published campaign.");
  return {
    id: row.id,
    positionId: row.position_id,
    positionTitle: titles.get(row.position_id),
    student: { name: row.student_name, studentId: row.student_id, email: row.student_email },
    submittedAt: row.submitted_at,
    motivation: row.motivation,
    availabilityIds: row.availability_ids,
    screeningStatus: row.screening_status,
    cv: { name: row.cv_name, mediaType: row.media_type, size: row.size },
    interview: null,
    result: null,
  };
}

async function projectApplications(db, state, rows) {
  const titles = positionTitles(state);
  const ids = rows.map(({ id }) => id);
  const interviews = state.locked
    ? await confirmedInterviewProjections(db, state.id, ids)
    : new Map();
  const published = state.locked ? await publishedApplicationResults(db, state.id, ids) : new Map();
  return rows.map((row) => ({
    ...projectApplication(row, titles),
    interview: interviews.get(row.id) ?? null,
    result: published.get(row.id) ?? null,
  }));
}

export async function executiveApplication(db, state, id) {
  const {
    rows: [row],
  } = await db.query(`${applicationSelect} AND a.id = $2`, [state.id, id]);
  if (!row) return undefined;
  const [application] = await projectApplications(db, state, [row]);
  return { ...application, internalNote: row.internal_note };
}

export async function applicationDetail(db, state, id, user) {
  const {
    rows: [row],
  } = await db.query(`${applicationSelect} AND a.id = $2`, [state.id, id]);
  if (!row) throw new HttpError(404, "APPLICATION_NOT_FOUND", "This application does not exist.");
  if (user.role !== "Executive" && row.applicant_id !== user.id) {
    throw new HttpError(403, "FORBIDDEN", "You do not have permission to read this application.");
  }
  const [application] = await projectApplications(db, state, [row]);
  return user.role === "Executive"
    ? { ...application, internalNote: row.internal_note }
    : application;
}

export async function screeningApplications(db, state) {
  const { rows } = await db.query(applicationSelect, [state.id]);
  const stats = {
    applications: rows.length,
    applicants: new Set(rows.map(({ applicant_id }) => applicant_id)).size,
    pending: 0,
    shortlisted: 0,
    rejected: 0,
  };
  for (const row of rows) stats[row.screening_status.toLowerCase()]++;
  const applications = await projectApplications(db, state, rows);
  return {
    applications: applications.map((application, index) => ({
      ...application,
      internalNote: rows[index].internal_note,
    })),
    stats,
  };
}
