import { demoData } from "./demo-data.mjs";
import { campaignId } from "../src/services/campaign-state.mjs";

export const demoInterviewSetupSeed = {
  id: "interview-setup",
  async apply({ db, profile }) {
    const fixture = demoData(profile);

    for (const [index, window] of fixture.windows.entries()) {
      await db.query(
        `INSERT INTO interview_windows (id, starts_at, ends_at, sort_order)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO NOTHING`,
        [window.id, window.startsAt, window.endsAt, index + 1],
      );
    }

    for (const room of fixture.rooms) {
      await db.query(
        `INSERT INTO interview_rooms (id, name)
         VALUES ($1, $2)
         ON CONFLICT (id) DO NOTHING`,
        [room.id, room.name],
      );
      for (const windowId of room.availabilityIds) {
        await db.query(
          `INSERT INTO interview_room_windows (room_id, window_id)
           VALUES ($1, $2)
           ON CONFLICT (room_id, window_id) DO NOTHING`,
          [room.id, windowId],
        );
      }
    }

    const { setup } = fixture;
    await db.query(
      `INSERT INTO interview_setups (campaign_id, interview_date, starts_at, ends_at, duration)
       VALUES ($1, $2, $3, $4, $5)`,
      [campaignId, setup.date, setup.startsAt, setup.endsAt, setup.duration],
    );

    for (const [index, roomId] of setup.roomIds.entries()) {
      await db.query(
        `INSERT INTO interview_setup_rooms (campaign_id, room_id, sort_order)
         VALUES ($1, $2, $3)`,
        [campaignId, roomId, index + 1],
      );
    }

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
  },
};
