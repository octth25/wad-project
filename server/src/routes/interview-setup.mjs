import { Router } from "express";
import { createAuth } from "../middleware/auth.mjs";
import { readCampaign, withCampaignTransaction } from "../services/campaign-state.mjs";
import { getInterviewSetup, updateInterviewSetup } from "../services/interview-setup.mjs";

export function createInterviewSetupRouter({ pool, config }) {
  const router = Router({ caseSensitive: true });
  const executive = createAuth({ pool, config }).requireRole("Executive");

  router.get("/interview-setup", executive, async (_req, res) => {
    const state = await readCampaign(pool);
    const result = await getInterviewSetup(pool, state);
    res.json(result);
  });

  router.put("/interview-setup", executive, async (req, res) => {
    const result = await withCampaignTransaction(pool, (db, state) =>
      updateInterviewSetup(db, state, req.body ?? {}),
    );
    res.json(result);
  });

  return router;
}
