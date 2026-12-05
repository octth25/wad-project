import { readFile } from "node:fs/promises";
import { positionDepartments, upsertPositions } from "../src/services/campaign-state.mjs";

const baseUrl = new URL("../../mock/data/", import.meta.url);
const { campaign, rooms, windows, setup, applications } = JSON.parse(
  await readFile(new URL("campaign.json", baseUrl), "utf8"),
);

export function demoData(profile = "standard") {
  const standard = profile === "standard";
  const a01 = {
    ...applications[0],
    internalNote: "Executive only: review Student A's writing sample.",
  };
  const a03 = {
    ...applications[0],
    id: "A03",
    applicantId: "U-STUDENT-B",
    submittedAt: "2026-10-15T09:40:00+07:00",
    motivation: "I want to contribute interviews to the SAB newsletter.",
    student: {
      name: "Nguyen Minh Student B",
      studentId: "DEMO-002",
      email: "student-b@example.test",
    },
  };
  return {
    campaign: standard ? structuredClone(campaign) : null,
    rooms: structuredClone(rooms),
    windows: structuredClone(windows),
    setup: structuredClone(standard ? setup : { ...setup, interviewers: [], roomIds: [] }),
    applications: standard ? structuredClone([a01, applications[1], a03]) : [],
    nextApplicationNumber: standard ? 4 : 1,
    cv: {
      source: new URL("demo-cv.pdf", baseUrl),
      name: "demo-cv.pdf",
      mediaType: "application/pdf",
    },
  };
}

export const demoCampaignSeed = {
  id: "campaign",
  async apply({ db, config, profile }) {
    const fixture = demoData(profile);
    await db.query(
      "INSERT INTO campaign_state (id, published, demo_now, interview_date) VALUES ($1, $2, $3, $4)",
      [campaign.id, fixture.campaign, `${config.appToday}T10:00:00+07:00`, fixture.setup.date],
    );
    if (fixture.campaign) await upsertPositions(db, positionDepartments(fixture.campaign));
  },
};
