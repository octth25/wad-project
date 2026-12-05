import { Router } from "express";
import { createAuth } from "../middleware/auth.mjs";
import { readCampaign, withCampaignTransaction } from "../services/campaign-state.mjs";
import {
  getAssignedInterview,
  listMyInterviews,
  submitAssessment,
} from "../services/assessments.mjs";

export function createAssessmentsRouter({ pool, config }) {
  const router = Router({ caseSensitive: true });
  const interviewer = createAuth({ pool, config }).requireRole("Interviewer");

  router.get("/interviews/mine", interviewer, async (req, res) => {
    const state = await readCampaign(pool);
    const interviews = await listMyInterviews(pool, state, req.user);
    res.json({ interviews });
  });

  router.get("/interviews/:id", interviewer, async (req, res) => {
    const state = await readCampaign(pool);
    const interview = await getAssignedInterview(pool, state, req.user, req.params.id);
    res.json({ interview });
  });

  router.post("/interviews/:id/assessment", interviewer, async (req, res) => {
    const interview = await withCampaignTransaction(pool, (db, state) =>
      submitAssessment(db, state, req.user, req.params.id, req.body ?? {}),
    );
    res.status(201).json({ interview });
  });

  return router;
}
