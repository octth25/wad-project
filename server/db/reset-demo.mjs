// Register new migration-owned domain tables here when they become part of the marking seed.
// RESTRICT protects unrelated tables if a new dependency has not yet been registered.
const demoTables = [
  "campaign_state",
  "campaign_positions",
  "application_counters",
  "applications",
  "application_cvs",
  "interview_windows",
  "interview_rooms",
  "interview_room_windows",
  "interview_setups",
  "interview_setup_rooms",
  "interview_setup_interviewers",
  "interview_setup_interviewer_positions",
  "interview_setup_interviewer_windows",
  "interview_schedules",
  "schedule_assignments",
  "confirmed_interviews",
  "interview_assessments",
  "application_results",
  "users",
  "seed_profiles",
];

export async function resetDemoRows(db) {
  const {
    rows: [{ name }],
  } = await db.query("SELECT current_schema() AS name");
  const schema = `"${name.replaceAll('"', '""')}"`;
  const tables = demoTables.map((table) => `${schema}.${table}`).join(", ");
  // Lock the campaign first, matching the entry point for regular campaign-dependent writes.
  await db.query(`LOCK TABLE ${tables} IN ACCESS EXCLUSIVE MODE`);
  const { rows } = await db.query(`SELECT storage_key FROM ${schema}.application_cvs`);
  await db.query(`TRUNCATE TABLE ${tables} RESTART IDENTITY RESTRICT`);
  return rows.map(({ storage_key: key }) => key);
}
