import { HttpError, invalid } from "../middleware/errors.mjs";
import { isDate, isObject } from "../validation.mjs";
import { campaignId, requireUnlocked } from "./campaign-state.mjs";
import {
  pruneInterviewerPositions,
  readSetupAndCatalog,
  replaceInterviewSetup,
} from "../repositories/interview-setup.mjs";
import { markDraftUnsaved } from "../repositories/scheduling.mjs";

export function isTime(value) {
  return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function minutes(value) {
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

function knownIds(value, allowed) {
  if (!Array.isArray(value)) return false;
  const seen = new Set();
  for (const id of value) {
    if (typeof id !== "string" || !allowed.has(id) || seen.has(id)) return false;
    seen.add(id);
  }
  return true;
}

export async function getInterviewSetup(db, state) {
  return readSetupAndCatalog(db, state.id);
}

export async function updateInterviewSetup(db, state, body) {
  requireUnlocked(state);
  if (!state.published) {
    throw new HttpError(
      409,
      "CAMPAIGN_NOT_PUBLISHED",
      "Publish a campaign before configuring interviews.",
    );
  }

  const { catalog } = await readSetupAndCatalog(db, state.id);
  const fields = {};
  const { date, startsAt, endsAt, duration, interviewers, roomIds } = body;

  if (!isDate(date) || date <= state.published.closesOn || date < state.now.slice(0, 10)) {
    fields.date =
      "Use an interview date after applications close and on or after the current date.";
  }
  if (typeof duration !== "number" || ![15, 20, 30].includes(duration)) {
    fields.duration = "Choose 15, 20 or 30 minutes.";
  }
  if (!isTime(startsAt)) {
    fields.startsAt = "Use a valid HH:mm start time.";
  }
  if (
    !isTime(endsAt) ||
    (isTime(startsAt) && minutes(endsAt) - minutes(startsAt) < (fields.duration ? 1 : duration))
  ) {
    fields.endsAt = "Leave time for at least one full interview.";
  }

  const knownInterviewers = new Set(catalog.interviewers.map(({ id }) => id));
  const publishedPositions = new Set(
    state.published.departments.flatMap(({ positions }) => positions.map(({ id }) => id)),
  );
  const knownWindows = new Set(catalog.windows.map(({ id }) => id));
  const knownRooms = new Set(catalog.rooms.map(({ id }) => id));

  if (!Array.isArray(interviewers) || interviewers.length > knownInterviewers.size) {
    fields.interviewers = "Choose from the available interviewers.";
  } else {
    const selected = new Set();
    interviewers.forEach((entry, index) => {
      const prefix = `interviewers.${index}.`;
      const id = isObject(entry) ? entry.id : undefined;
      if (typeof id !== "string" || !knownInterviewers.has(id) || selected.has(id)) {
        fields[prefix + "id"] = "Choose a distinct known interviewer.";
      } else {
        selected.add(id);
      }
      if (!isObject(entry) || !knownIds(entry.positionIds, publishedPositions)) {
        fields[prefix + "positionIds"] = "Choose distinct campaign positions.";
      }
      if (!isObject(entry) || !knownIds(entry.availabilityIds, knownWindows)) {
        fields[prefix + "availabilityIds"] = "Choose distinct club windows.";
      }
    });
  }

  if (!knownIds(roomIds, knownRooms)) {
    fields.roomIds = "Choose distinct existing rooms.";
  }

  invalid(fields);

  const normalized = {
    date,
    startsAt,
    endsAt,
    duration,
    roomIds: [...roomIds],
    interviewers: interviewers.map(({ id, positionIds, availabilityIds }) => ({
      id,
      positionIds: [...positionIds],
      availabilityIds: [...availabilityIds],
    })),
  };

  await replaceInterviewSetup(db, state.id, normalized);
  await markDraftUnsaved(db, state.id);
  return readSetupAndCatalog(db, state.id);
}

export async function handleAfterCampaignPublish(db, { positionIds }) {
  await pruneInterviewerPositions(db, campaignId, positionIds);
  await markDraftUnsaved(db, campaignId);
}
