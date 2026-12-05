import { withTransaction } from "../db.mjs";
import { HttpError } from "../middleware/errors.mjs";

export const campaignId = "sab-2026";
export const club = Object.freeze({ id: "sab", name: "Student Activities Board — SAB" });

const selectCampaign = `SELECT id, draft, published, demo_now AS now,
  to_char(interview_date, 'YYYY-MM-DD') AS "interviewDate", schedule_confirmed AS locked
  FROM campaign_state WHERE id = $1`;

export async function readCampaign(db) {
  const {
    rows: [state],
  } = await db.query(selectCampaign, [campaignId]);
  if (!state) throw new Error("Initialize campaign state with npm run seed.");
  return state;
}

// Every domain takes this lock before accessing rows whose writes affect confirmation/publication.
export function withCampaignTransaction(pool, callback) {
  return withTransaction(pool, async (db) => {
    const {
      rows: [state],
    } = await db.query(`${selectCampaign} FOR UPDATE`, [campaignId]);
    if (!state) throw new Error("Initialize campaign state with npm run seed.");
    return callback(db, state);
  });
}

export function requireUnlocked(state) {
  if (state.locked)
    throw new HttpError(409, "SCHEDULE_LOCKED", "The confirmed interview schedule is read-only.");
}

export function positionDepartments(campaign) {
  return new Map(
    campaign?.departments.flatMap(({ id, positions }) =>
      positions.map((position) => [position.id, id]),
    ),
  );
}

export async function upsertPositions(db, positions) {
  await db.query(
    `INSERT INTO campaign_positions (campaign_id, id, department_id)
    SELECT $1, id, department_id FROM unnest($2::text[], $3::text[]) AS position(id, department_id)
    ON CONFLICT (campaign_id, id) DO UPDATE SET department_id = EXCLUDED.department_id`,
    [campaignId, [...positions.keys()], [...positions.values()]],
  );
}
