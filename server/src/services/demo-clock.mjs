import { HttpError } from "../middleware/errors.mjs";
import { readCampaign } from "./campaign-state.mjs";

function nextDay(date) {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

function getPhase({ published, now, locked, interviewDate }) {
  if (!published) return "NotPublished";
  const today = now.slice(0, 10);
  if (today < published.opensOn) return "Upcoming";
  if (today <= published.closesOn) return "Open";
  return locked && today > interviewDate ? "PostInterview" : "Closed";
}

export function createDemoClock({ pool, config }) {
  function fromState(state) {
    const phase = getPhase(state);
    return {
      phase,
      now: state.now,
      canAdvance:
        config.demoAdvanceEnabled &&
        (phase === "Upcoming" || phase === "Open" || (phase === "Closed" && state.locked)),
    };
  }

  return {
    fromState,
    async read(db = pool) {
      return fromState(await readCampaign(db));
    },
    async advance(db, state) {
      const { phase, canAdvance } = fromState(state);
      if (!canAdvance)
        throw new HttpError(409, "DEMO_PHASE_BLOCKED", "No demo transition is available.");
      const days = {
        Upcoming: state.published.opensOn,
        Open: nextDay(state.published.closesOn),
        Closed: nextDay(state.interviewDate),
      };
      const now = `${days[phase]}T00:00:00+07:00`;
      await db.query("UPDATE campaign_state SET demo_now = $2 WHERE id = $1", [state.id, now]);
      return fromState({ ...state, now });
    },
  };
}
