export async function readScheduleRow(db, campaignId) {
  const {
    rows: [row],
  } = await db.query(
    `SELECT campaign_id AS "campaignId", status,
            to_char(interview_date, 'YYYY-MM-DD') AS date,
            starts_at AS "startsAt", ends_at AS "endsAt",
            duration, saved, confirmed_at AS "confirmedAt"
     FROM interview_schedules
     WHERE campaign_id = $1`,
    [campaignId],
  );
  return row ?? null;
}

export async function readDraftAssignments(db, campaignId) {
  const { rows } = await db.query(
    `SELECT application_id AS "applicationId",
            interviewer_id AS "interviewerId",
            room_id AS "roomId",
            starts_at AS "startsAt",
            ends_at AS "endsAt",
            unassigned_reason AS "unassignedReason"
     FROM schedule_assignments
     WHERE campaign_id = $1
     ORDER BY application_id`,
    [campaignId],
  );
  return new Map(rows.map((row) => [row.applicationId, row]));
}

export async function readShortlistedApplications(db, campaignId) {
  // Structural S4 guarantee: internal_note is never selected in scheduling queries.
  const { rows } = await db.query(
    `SELECT id, applicant_id AS "applicantId", position_id AS "positionId",
            student_name AS "studentName", availability_ids AS "availabilityIds"
     FROM applications
     WHERE campaign_id = $1 AND screening_status = 'Shortlisted'`,
    [campaignId],
  );
  return rows.sort((a, b) => a.id.localeCompare(b.id, "en", { numeric: true }));
}

export async function listPendingApplicationIds(db, campaignId) {
  const { rows } = await db.query(
    `SELECT id
     FROM applications
     WHERE campaign_id = $1 AND screening_status = 'Pending'`,
    [campaignId],
  );
  return rows.map((row) => row.id).sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}

export async function replaceDraftSchedule(db, campaignId, settings, assignments) {
  await db.query(
    `INSERT INTO interview_schedules (campaign_id, status, interview_date, starts_at, ends_at, duration, saved, confirmed_at)
     VALUES ($1, 'Draft', $2, $3, $4, $5, false, NULL)
     ON CONFLICT (campaign_id) DO UPDATE
       SET status = 'Draft',
           interview_date = EXCLUDED.interview_date,
           starts_at = EXCLUDED.starts_at,
           ends_at = EXCLUDED.ends_at,
           duration = EXCLUDED.duration,
           saved = false,
           confirmed_at = NULL`,
    [campaignId, settings.date, settings.startsAt, settings.endsAt, settings.duration],
  );

  await db.query("DELETE FROM schedule_assignments WHERE campaign_id = $1", [campaignId]);

  for (const entry of assignments) {
    await db.query(
      `INSERT INTO schedule_assignments (
         campaign_id, application_id, interviewer_id, room_id, starts_at, ends_at, unassigned_reason
       ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        campaignId,
        entry.applicationId,
        entry.interviewerId ?? null,
        entry.roomId ?? null,
        entry.startsAt ?? null,
        entry.endsAt ?? null,
        entry.unassignedReason ?? null,
      ],
    );
  }
}

export async function upsertDraftAssignment(db, campaignId, applicationId, assignment) {
  await db.query(
    `INSERT INTO schedule_assignments (
       campaign_id, application_id, interviewer_id, room_id, starts_at, ends_at, unassigned_reason
     ) VALUES ($1, $2, $3, $4, $5, $6, NULL)
     ON CONFLICT (campaign_id, application_id) DO UPDATE
       SET interviewer_id = EXCLUDED.interviewer_id,
           room_id = EXCLUDED.room_id,
           starts_at = EXCLUDED.starts_at,
           ends_at = EXCLUDED.ends_at,
           unassigned_reason = NULL`,
    [
      campaignId,
      applicationId,
      assignment.interviewerId,
      assignment.roomId,
      assignment.startsAt,
      assignment.endsAt,
    ],
  );
  await db.query(
    "UPDATE interview_schedules SET saved = false WHERE campaign_id = $1 AND status = 'Draft'",
    [campaignId],
  );
}

export async function clearDraftAssignment(db, campaignId, applicationId) {
  await db.query(
    "DELETE FROM schedule_assignments WHERE campaign_id = $1 AND application_id = $2",
    [campaignId, applicationId],
  );
  await db.query(
    "UPDATE interview_schedules SET saved = false WHERE campaign_id = $1 AND status = 'Draft'",
    [campaignId],
  );
}

export async function markScheduleSaved(db, campaignId, saved) {
  await db.query(
    "UPDATE interview_schedules SET saved = $2 WHERE campaign_id = $1 AND status = 'Draft'",
    [campaignId, saved],
  );
}

export async function markDraftUnsaved(db, campaignId) {
  await db.query(
    "UPDATE interview_schedules SET saved = false WHERE campaign_id = $1 AND status = 'Draft'",
    [campaignId],
  );
}

export async function deleteDraftAssignmentForApplication(db, campaignId, applicationId) {
  await db.query(
    "DELETE FROM schedule_assignments WHERE campaign_id = $1 AND application_id = $2",
    [campaignId, applicationId],
  );
}

export async function commitConfirmedSchedule(db, campaignId, confirmedAt, interviewDate, rows) {
  for (const row of rows) {
    await db.query(
      `INSERT INTO confirmed_interviews (
         application_id, campaign_id, interviewer_id, room_id, interview_date,
         starts_at, ends_at, position_id, position_title, applicant_name,
         interviewer_name, room_name
       ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
      [
        row.applicationId,
        campaignId,
        row.interviewerId,
        row.roomId,
        interviewDate,
        row.startsAt,
        row.endsAt,
        row.positionId,
        row.positionTitle,
        row.applicantName,
        row.interviewerName,
        row.roomName,
      ],
    );
  }
  await db.query(
    `UPDATE interview_schedules
     SET status = 'Confirmed', saved = true, confirmed_at = $2
     WHERE campaign_id = $1`,
    [campaignId, confirmedAt],
  );
  await db.query("UPDATE campaign_state SET schedule_confirmed = true WHERE id = $1", [campaignId]);
}

export async function readConfirmedInterviews(db, campaignId) {
  const { rows } = await db.query(
    `SELECT application_id AS "applicationId",
            applicant_name AS "applicantName",
            position_id AS "positionId",
            position_title AS "positionTitle",
            interviewer_id AS "interviewerId",
            interviewer_name AS "interviewerName",
            room_id AS "roomId",
            room_name AS "roomName",
            starts_at AS "startsAt",
            ends_at AS "endsAt"
     FROM confirmed_interviews
     WHERE campaign_id = $1`,
    [campaignId],
  );
  return rows.sort((a, b) =>
    a.applicationId.localeCompare(b.applicationId, "en", { numeric: true }),
  );
}
