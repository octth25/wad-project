export async function resultOutcomes(db, campaignId) {
  const { rows } = await db.query(
    `
    SELECT r.application_id AS "applicationId", r.decision, r.published_at AS "publishedAt"
    FROM application_results r JOIN applications a ON a.id = r.application_id
    WHERE a.campaign_id = $1`,
    [campaignId],
  );
  return new Map(rows.map(({ applicationId, ...outcome }) => [applicationId, outcome]));
}

export async function findOutcome(db, campaignId, applicationId) {
  const {
    rows: [outcome],
  } = await db.query(
    `
    SELECT r.decision, r.published_at AS "publishedAt"
    FROM application_results r JOIN applications a ON a.id = r.application_id
    WHERE a.campaign_id = $1 AND a.id = $2`,
    [campaignId, applicationId],
  );
  return outcome;
}

export async function saveResultDraft(db, campaignId, applicationId, decision) {
  const {
    rows: [outcome],
  } = await db.query(
    `
    INSERT INTO application_results (application_id, decision)
    SELECT id, $3 FROM applications WHERE campaign_id = $1 AND id = $2
    ON CONFLICT (application_id) DO UPDATE SET decision = EXCLUDED.decision
    RETURNING decision, published_at AS "publishedAt"`,
    [campaignId, applicationId, decision],
  );
  return outcome;
}

export async function publishResult(db, campaignId, applicationId, now) {
  const {
    rows: [outcome],
  } = await db.query(
    `
    UPDATE application_results r SET published_at = COALESCE(r.published_at, $3)
    FROM applications a WHERE a.id = r.application_id AND a.campaign_id = $1 AND a.id = $2
    RETURNING r.decision, r.published_at AS "publishedAt"`,
    [campaignId, applicationId, now],
  );
  return outcome;
}

export async function publishedApplicationResults(db, campaignId, applicationIds) {
  if (!applicationIds.length) return new Map();
  const { rows } = await db.query(
    `
    SELECT r.application_id AS "applicationId", r.decision
    FROM application_results r JOIN applications a ON a.id = r.application_id
    WHERE a.campaign_id = $1 AND a.id = ANY($2::text[]) AND r.published_at IS NOT NULL`,
    [campaignId, applicationIds],
  );
  return new Map(rows.map(({ applicationId, decision }) => [applicationId, decision]));
}

export async function ownerNotifications(db, campaignId, applicantId) {
  const { rows } = await db.query(
    `
    SELECT 'N-' || a.id AS id, a.id AS "applicationId", ci.position_title AS "positionTitle",
      r.decision AS result, r.published_at AS "publishedAt"
    FROM application_results r JOIN applications a ON a.id = r.application_id
    JOIN confirmed_interviews ci ON ci.application_id = a.id AND ci.campaign_id = a.campaign_id
    WHERE a.campaign_id = $1 AND a.applicant_id = $2 AND r.published_at IS NOT NULL
    ORDER BY r.published_at::timestamptz DESC, a.id ASC`,
    [campaignId, applicantId],
  );
  return rows;
}
