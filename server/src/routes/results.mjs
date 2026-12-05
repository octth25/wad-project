import { Router } from "express";
import { createAuth } from "../middleware/auth.mjs";
import { ownerNotifications } from "../repositories/results.mjs";
import { withCampaignTransaction } from "../services/campaign-state.mjs";
import { listResults, publishApplicationResult, recordResult } from "../services/results.mjs";

export function createResultsRouter({ pool, config }) {
  const router = Router({ caseSensitive: true });
  const auth = createAuth({ pool, config });
  const executive = auth.requireRole("Executive");

  router.get("/results", executive, async (_req, res) => {
    const results = await withCampaignTransaction(pool, (db, state) => listResults(db, state));
    res.json({ results });
  });

  router.put("/results/:id", executive, async (req, res) => {
    const result = await withCampaignTransaction(pool, (db, state) =>
      recordResult(db, state, req.params.id, req.body ?? {}),
    );
    res.json({ result });
  });

  router.post("/applications/:id/result/publish", executive, async (req, res) => {
    const result = await withCampaignTransaction(pool, (db, state) =>
      publishApplicationResult(db, state, req.params.id),
    );
    res.json({ result });
  });

  router.get("/notifications", auth.requireRole("Applicant"), async (req, res) => {
    const notifications = await withCampaignTransaction(pool, (db, state) =>
      ownerNotifications(db, state.id, req.user.id),
    );
    res.json({ notifications });
  });
  return router;
}
