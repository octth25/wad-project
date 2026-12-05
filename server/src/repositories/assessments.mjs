// Structural S4 guarantee: none of the queries in this module ever select applications.internal_note.

function mapInterviewRow(row) {
  return {
    id: row.applicationId,
    applicationId: row.applicationId,
    positionId: row.positionId,
    positionTitle: row.positionTitle,
    applicantName: row.applicantName,
    date: row.date,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    roomId: row.roomId,
    roomName: row.roomName,
    cv: {
      name: row.cvName,
      mediaType: row.cvMediaType,
      size: row.cvSize,
    },
    assessment:
      row.score === null
        ? null
        : {
            score: row.score,
            feedback: row.feedback,
            submittedAt: row.submittedAt,
          },
  };
}

export async function listInterviewerConfirmedInterviews(db, campaignId, interviewerId) {
  const { rows } = await db.query(
    `SELECT ci.application_id AS "applicationId",
            ci.position_id AS "positionId",
            ci.position_title AS "positionTitle",
            ci.applicant_name AS "applicantName",
            to_char(ci.interview_date, 'YYYY-MM-DD') AS date,
            ci.starts_at AS "startsAt",
            ci.ends_at AS "endsAt",
            ci.room_id AS "roomId",
            ci.room_name AS "roomName",
            cv.name AS "cvName",
            cv.media_type AS "cvMediaType",
            cv.size AS "cvSize",
            ia.score AS score,
            ia.feedback AS feedback,
            ia.submitted_at AS "submittedAt"
     FROM confirmed_interviews ci
     JOIN application_cvs cv ON cv.application_id = ci.application_id
     LEFT JOIN interview_assessments ia ON ia.application_id = ci.application_id
     WHERE ci.campaign_id = $1 AND ci.interviewer_id = $2
     ORDER BY ci.starts_at ASC, ci.application_id ASC`,
    [campaignId, interviewerId],
  );
  return rows.map(mapInterviewRow);
}

export async function findConfirmedInterview(db, campaignId, applicationId) {
  const {
    rows: [row],
  } = await db.query(
    `SELECT ci.application_id AS "applicationId",
            ci.interviewer_id AS "interviewerId",
            ci.position_id AS "positionId",
            ci.position_title AS "positionTitle",
            ci.applicant_name AS "applicantName",
            to_char(ci.interview_date, 'YYYY-MM-DD') AS date,
            ci.starts_at AS "startsAt",
            ci.ends_at AS "endsAt",
            ci.room_id AS "roomId",
            ci.room_name AS "roomName",
            cv.name AS "cvName",
            cv.media_type AS "cvMediaType",
            cv.size AS "cvSize",
            ia.score AS score,
            ia.feedback AS feedback,
            ia.submitted_at AS "submittedAt"
     FROM confirmed_interviews ci
     JOIN application_cvs cv ON cv.application_id = ci.application_id
     LEFT JOIN interview_assessments ia ON ia.application_id = ci.application_id
     WHERE ci.campaign_id = $1 AND ci.application_id = $2`,
    [campaignId, applicationId],
  );
  if (!row) return null;
  return {
    interviewerId: row.interviewerId,
    interview: mapInterviewRow(row),
  };
}

export async function insertAssessment(
  db,
  { applicationId, interviewerId, score, feedback, submittedAt },
) {
  await db.query(
    `INSERT INTO interview_assessments (application_id, interviewer_id, score, feedback, submitted_at)
     VALUES ($1, $2, $3, $4, $5)`,
    [applicationId, interviewerId, score, feedback, submittedAt],
  );
}

// Cross-domain read helpers for Trung's C6/C11 integration:

export async function isAssignedConfirmedInterviewer(db, applicationId, interviewerId) {
  const { rowCount } = await db.query(
    `SELECT 1
     FROM confirmed_interviews
     WHERE application_id = $1 AND interviewer_id = $2`,
    [applicationId, interviewerId],
  );
  return rowCount > 0;
}

export async function confirmedInterviewProjections(db, campaignId, applicationIds) {
  if (!applicationIds.length) return new Map();
  const { rows } = await db.query(
    `SELECT application_id AS "applicationId",
            to_char(interview_date, 'YYYY-MM-DD') AS date,
            starts_at AS "startsAt",
            ends_at AS "endsAt",
            room_id AS "roomId",
            room_name AS "roomName"
     FROM confirmed_interviews
     WHERE campaign_id = $1 AND application_id = ANY($2::text[])`,
    [campaignId, applicationIds],
  );
  return new Map(rows.map(({ applicationId, ...projection }) => [applicationId, projection]));
}

export async function listConfirmedWithAssessments(db, campaignId) {
  const { rows } = await db.query(
    `SELECT ci.application_id AS "applicationId",
            ci.position_title AS "positionTitle",
            ci.applicant_name AS "applicantName",
            ia.score AS score,
            ia.feedback AS feedback,
            ia.submitted_at AS "submittedAt"
     FROM confirmed_interviews ci
     LEFT JOIN interview_assessments ia ON ia.application_id = ci.application_id
     WHERE ci.campaign_id = $1`,
    [campaignId],
  );
  return rows
    .sort((a, b) => a.applicationId.localeCompare(b.applicationId, "en", { numeric: true }))
    .map((row) => ({
      applicationId: row.applicationId,
      positionTitle: row.positionTitle,
      applicantName: row.applicantName,
      assessment:
        row.score === null
          ? null
          : { score: row.score, feedback: row.feedback, submittedAt: row.submittedAt },
    }));
}
