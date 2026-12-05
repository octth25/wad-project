import { Router } from "express";
import { createAuth } from "../middleware/auth.mjs";
import { HttpError, invalid } from "../middleware/errors.mjs";
import { buildDraft } from "../services/campaign-draft.mjs";
import {
  club,
  positionDepartments,
  readCampaign,
  requireUnlocked,
  upsertPositions,
  withCampaignTransaction,
} from "../services/campaign-state.mjs";

function publishedCampaign(published, phase) {
  return (
    published && { ...published, status: "Published", acceptingApplications: phase === "Open" }
  );
}

function inUse() {
  return new HttpError(
    409,
    "CAMPAIGN_IN_USE",
    "Preserve submitted positions and the dates of existing submissions.",
  );
}

async function publish(db, state, clock, campaignHooks) {
  requireUnlocked(state);
  if (!state.draft)
    throw new HttpError(409, "NO_DRAFT", "Save a campaign draft before publishing.");
  const { status: _status, ...draft } = state.draft;
  if (draft.closesOn >= state.interviewDate)
    invalid({ closesOn: "Close applications before the interview date." });
  if (
    clock.fromState(state).phase === "Closed" &&
    (draft.opensOn !== state.published.opensOn || draft.closesOn !== state.published.closesOn)
  ) {
    throw new HttpError(
      409,
      "CAMPAIGN_IN_USE",
      "Application dates cannot change after the campaign closes.",
    );
  }
  const before = positionDepartments(state.published);
  const after = positionDepartments(draft);
  const submissions = (await campaignHooks.listSubmissions?.(db)) ?? [];
  for (const { positionId, submittedAt } of submissions) {
    const day = submittedAt.slice(0, 10);
    if (
      !after.has(positionId) ||
      after.get(positionId) !== before.get(positionId) ||
      day < draft.opensOn ||
      day > draft.closesOn
    ) {
      throw inUse();
    }
  }
  await upsertPositions(db, after);
  await db.query("UPDATE campaign_state SET published = $2, draft = NULL WHERE id = $1", [
    state.id,
    draft,
  ]);
  const positionIds = [...after.keys()];
  await campaignHooks.afterPublish?.(db, { positionIds });
  try {
    await db.query(
      "DELETE FROM campaign_positions WHERE campaign_id = $1 AND NOT (id = ANY($2::text[]))",
      [state.id, positionIds],
    );
  } catch (error) {
    if (error.code === "23503") throw inUse();
    throw error;
  }
  return publishedCampaign(draft, clock.fromState({ ...state, published: draft }).phase);
}

export function createCampaignRouter({ pool, config, clock, campaignHooks = {} }) {
  const router = Router({ caseSensitive: true });
  const executive = createAuth({ pool, config }).requireRole("Executive");
  router.get("/campaign/public", async (_req, res) => {
    const state = await readCampaign(pool);
    if (!state.published)
      throw new HttpError(404, "CAMPAIGN_NOT_PUBLISHED", "There is no published campaign.");
    res.json({ campaign: publishedCampaign(state.published, clock.fromState(state).phase) });
  });
  router.get("/campaign", executive, async (_req, res) => {
    const state = await readCampaign(pool);
    const info = clock.fromState(state);
    res.json({
      published: publishedCampaign(state.published, info.phase),
      draft: state.draft,
      ...info,
      club,
      interviewDate: state.interviewDate,
      locked: state.locked,
    });
  });
  router.put("/campaign/draft", executive, async (req, res) => {
    const draft = await withCampaignTransaction(pool, async (db, state) => {
      requireUnlocked(state);
      const nextDraft = buildDraft(req.body ?? {});
      await db.query("UPDATE campaign_state SET draft = $2 WHERE id = $1", [state.id, nextDraft]);
      return nextDraft;
    });
    res.json({ draft });
  });
  router.post("/campaign/publish", executive, async (_req, res) => {
    const campaign = await withCampaignTransaction(pool, (db, state) =>
      publish(db, state, clock, campaignHooks),
    );
    res.json({ campaign });
  });
  router.post("/demo/advance", executive, async (_req, res) => {
    const info = await withCampaignTransaction(pool, (db, state) => clock.advance(db, state));
    res.json(info);
  });
  return router;
}
