import { readFile } from "node:fs/promises";

const read = (name, encoding) => readFile(new URL(`../data/${name}`, import.meta.url), encoding);

export async function loadState() {
  const [rawAccounts, rawSeed, cv] = await Promise.all([
    read("accounts.json", "utf8"),
    read("campaign.json", "utf8"),
    read("demo-cv.pdf"),
  ]);
  const { clock, campaign, windows, rooms, setup, applications } = JSON.parse(rawSeed);
  return {
    accounts: JSON.parse(rawAccounts),
    clock,
    published: campaign,
    draft: null,
    windows,
    rooms,
    setup,
    applications: applications.map((app) => ({
      ...app, cv: { name: "demo-cv.pdf", mediaType: "application/pdf", bytes: cv },
    })),
    nextApplication: applications.length + 1,
    schedule: null,
    assessments: new Map(),
    results: new Map(),
  };
}

export const allRoles = ["Executive", "Applicant", "Interviewer"];
export const executive = ["Executive"];
export const applicant = ["Applicant"];
export const interviewer = ["Interviewer"];

export function positions(campaign) {
  return campaign?.departments.flatMap((department) =>
    department.positions.map((position) => ({ ...position, departmentId: department.id }))) ?? [];
}

export function nextDay(date) {
  const following = new Date(`${date}T00:00:00Z`);
  following.setUTCDate(following.getUTCDate() + 1);
  return following.toISOString().slice(0, 10);
}

export function phase(state) {
  const date = state.clock.slice(0, 10);
  if (date < state.published.opensOn) return "Upcoming";
  if (date <= state.published.closesOn) return "Open";
  return state.schedule?.confirmed && date > state.schedule.date ? "PostInterview" : "Closed";
}

export function phaseInfo(state) {
  const current = phase(state);
  return {
    phase: current,
    now: state.clock,
    canAdvance: current === "Upcoming" || current === "Open" || (current === "Closed" && state.schedule?.confirmed === true),
  };
}

export function markScheduleUnsaved(state) {
  if (state.schedule) state.schedule.saved = false;
}
