import { campaignId } from "./campaign-state.mjs";

export async function listSubmissions(db) {
  const { rows } = await db.query(
    'SELECT position_id AS "positionId", submitted_at AS "submittedAt" FROM applications WHERE campaign_id = $1',
    [campaignId]);
  return rows;
}

export async function applicantApplications(db, state, applicantId) {
  const { rows } = await db.query(`
    SELECT a.id, a.position_id, a.student_name, a.student_id, a.student_email, a.submitted_at,
      a.motivation, a.availability_ids, a.screening_status, c.name AS cv_name, c.media_type, c.size
    FROM applications a JOIN application_cvs c ON c.application_id = a.id
    WHERE a.campaign_id = $1 AND a.applicant_id = $2
    ORDER BY a.id`, [state.id, applicantId]);
  const titles = positionTitles(state);
  return rows.map((row) => projectApplication(row, titles));
}

function positionTitles(state) {
  return new Map(state.published?.departments.flatMap(({ positions }) =>
    positions.map(({ id, title }) => [id, title])) ?? []);
}

function projectApplication(row, titles) {
  if (!titles.has(row.position_id)) throw new Error("Application position is absent from its published campaign.");
  return {
    id: row.id, positionId: row.position_id, positionTitle: titles.get(row.position_id),
    student: { name: row.student_name, studentId: row.student_id, email: row.student_email },
    submittedAt: row.submitted_at, motivation: row.motivation, availabilityIds: row.availability_ids,
    screeningStatus: row.screening_status,
    cv: { name: row.cv_name, mediaType: row.media_type, size: row.size },
    interview: null, result: null,
  };
}

export async function executiveApplication(db, state, id) {
  const { rows: [row] } = await db.query(`
    SELECT a.*, c.name AS cv_name, c.media_type, c.size
    FROM applications a JOIN application_cvs c ON c.application_id = a.id
    WHERE a.campaign_id = $1 AND a.id = $2`, [state.id, id]);
  const titles = positionTitles(state);
  return row && { ...projectApplication(row, titles), internalNote: row.internal_note };
}
