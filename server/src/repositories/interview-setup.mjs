export async function listClubWindows(db) {
  const { rows } = await db.query(
    `SELECT id, starts_at AS "startsAt", ends_at AS "endsAt"
     FROM interview_windows
     ORDER BY sort_order, id`,
  );
  return rows;
}

export async function readSetupAndCatalog(db, campaignId) {
  // Run sequentially so callers passing a single pg transaction client never pipeline queries on one client.
  const windows = await listClubWindows(db);
  const roomsRes = await db.query("SELECT id, name FROM interview_rooms ORDER BY id");
  const roomWindowsRes = await db.query(
    `SELECT rw.room_id, rw.window_id
     FROM interview_room_windows rw
     JOIN interview_windows w ON w.id = rw.window_id
     ORDER BY rw.room_id, w.sort_order, rw.window_id`,
  );
  const interviewersRes = await db.query(
    `SELECT id, name
     FROM users
     WHERE role = 'Interviewer'
     ORDER BY CASE id WHEN 'U-CONTENT' THEN 0 WHEN 'U-COMMS' THEN 1 ELSE 2 END, id`,
  );
  const setupRes = await db.query(
    `SELECT to_char(interview_date, 'YYYY-MM-DD') AS date,
            starts_at AS "startsAt", ends_at AS "endsAt", duration
     FROM interview_setups
     WHERE campaign_id = $1`,
    [campaignId],
  );
  const setupRoomsRes = await db.query(
    `SELECT room_id
     FROM interview_setup_rooms
     WHERE campaign_id = $1
     ORDER BY sort_order, room_id`,
    [campaignId],
  );
  const setupInterviewersRes = await db.query(
    `SELECT interviewer_id
     FROM interview_setup_interviewers
     WHERE campaign_id = $1
     ORDER BY sort_order, interviewer_id`,
    [campaignId],
  );
  const setupPositionsRes = await db.query(
    `SELECT interviewer_id, position_id
     FROM interview_setup_interviewer_positions
     WHERE campaign_id = $1
     ORDER BY interviewer_id, sort_order, position_id`,
    [campaignId],
  );
  const setupWindowsRes = await db.query(
    `SELECT sw.interviewer_id, sw.window_id
     FROM interview_setup_interviewer_windows sw
     JOIN interview_windows w ON w.id = sw.window_id
     WHERE sw.campaign_id = $1
     ORDER BY sw.interviewer_id, sw.sort_order, w.sort_order, sw.window_id`,
    [campaignId],
  );

  const setupRow = setupRes.rows[0];
  if (!setupRow) throw new Error("Initialize interview setup with npm run seed.");

  const roomWindowMap = new Map();
  for (const { room_id, window_id } of roomWindowsRes.rows) {
    const list = roomWindowMap.get(room_id) ?? [];
    list.push(window_id);
    roomWindowMap.set(room_id, list);
  }

  const posMap = new Map();
  for (const { interviewer_id, position_id } of setupPositionsRes.rows) {
    const list = posMap.get(interviewer_id) ?? [];
    list.push(position_id);
    posMap.set(interviewer_id, list);
  }

  const winMap = new Map();
  for (const { interviewer_id, window_id } of setupWindowsRes.rows) {
    const list = winMap.get(interviewer_id) ?? [];
    list.push(window_id);
    winMap.set(interviewer_id, list);
  }

  return {
    setup: {
      date: setupRow.date,
      startsAt: setupRow.startsAt,
      endsAt: setupRow.endsAt,
      duration: setupRow.duration,
      interviewers: setupInterviewersRes.rows.map(({ interviewer_id }) => ({
        id: interviewer_id,
        positionIds: posMap.get(interviewer_id) ?? [],
        availabilityIds: winMap.get(interviewer_id) ?? [],
      })),
      roomIds: setupRoomsRes.rows.map(({ room_id }) => room_id),
    },
    catalog: {
      windows,
      rooms: roomsRes.rows.map(({ id, name }) => ({
        id,
        name,
        availabilityIds: roomWindowMap.get(id) ?? [],
      })),
      interviewers: interviewersRes.rows.map(({ id, name }) => ({ id, name })),
    },
  };
}

export async function replaceInterviewSetup(db, campaignId, setup) {
  await db.query(
    `INSERT INTO interview_setups (campaign_id, interview_date, starts_at, ends_at, duration)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (campaign_id) DO UPDATE
       SET interview_date = EXCLUDED.interview_date,
           starts_at = EXCLUDED.starts_at,
           ends_at = EXCLUDED.ends_at,
           duration = EXCLUDED.duration`,
    [campaignId, setup.date, setup.startsAt, setup.endsAt, setup.duration],
  );

  await db.query("UPDATE campaign_state SET interview_date = $2 WHERE id = $1", [
    campaignId,
    setup.date,
  ]);

  await db.query("DELETE FROM interview_setup_rooms WHERE campaign_id = $1", [campaignId]);
  for (const [index, roomId] of setup.roomIds.entries()) {
    await db.query(
      `INSERT INTO interview_setup_rooms (campaign_id, room_id, sort_order)
       VALUES ($1, $2, $3)`,
      [campaignId, roomId, index + 1],
    );
  }

  await db.query("DELETE FROM interview_setup_interviewers WHERE campaign_id = $1", [campaignId]);
  for (const [index, entry] of setup.interviewers.entries()) {
    await db.query(
      `INSERT INTO interview_setup_interviewers (campaign_id, interviewer_id, sort_order)
       VALUES ($1, $2, $3)`,
      [campaignId, entry.id, index + 1],
    );
    for (const [posIndex, positionId] of entry.positionIds.entries()) {
      await db.query(
        `INSERT INTO interview_setup_interviewer_positions (campaign_id, interviewer_id, position_id, sort_order)
         VALUES ($1, $2, $3, $4)`,
        [campaignId, entry.id, positionId, posIndex + 1],
      );
    }
    for (const [winIndex, windowId] of entry.availabilityIds.entries()) {
      await db.query(
        `INSERT INTO interview_setup_interviewer_windows (campaign_id, interviewer_id, window_id, sort_order)
         VALUES ($1, $2, $3, $4)`,
        [campaignId, entry.id, windowId, winIndex + 1],
      );
    }
  }
}

export async function pruneInterviewerPositions(db, campaignId, validPositionIds) {
  await db.query(
    `DELETE FROM interview_setup_interviewer_positions
     WHERE campaign_id = $1 AND NOT (position_id = ANY($2::text[]))`,
    [campaignId, validPositionIds],
  );
}
