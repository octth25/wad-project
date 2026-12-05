import { Router } from "express";
import { createAuth } from "../middleware/auth.mjs";
import { readCampaign, withCampaignTransaction } from "../services/campaign-state.mjs";
import {
  confirmSchedule,
  exportScheduleCsv,
  generateSchedule,
  getSchedule,
  saveSchedule,
  updateAssignment,
} from "../services/scheduling.mjs";

export function createSchedulingRouter({ pool, config, clock }) {
  const router = Router({ caseSensitive: true });
  const executive = createAuth({ pool, config }).requireRole("Executive");

  router.get("/schedule", executive, async (_req, res) => {
    const state = await readCampaign(pool);
    const schedule = await getSchedule(pool, state);
    res.json({ schedule });
  });

  router.post("/schedule/generate", executive, async (req, res) => {
    const schedule = await withCampaignTransaction(pool, (db, state) =>
      generateSchedule(db, state, req.body ?? {}),
    );
    res.json({ schedule });
  });

  router.put("/schedule/assignments/:id", executive, async (req, res) => {
    const schedule = await withCampaignTransaction(pool, (db, state) =>
      updateAssignment(db, state, req.params.id, req.body ?? {}),
    );
    res.json({ schedule });
  });

  router.post("/schedule/save", executive, async (_req, res) => {
    const schedule = await withCampaignTransaction(pool, (db, state) => saveSchedule(db, state));
    res.json({ schedule });
  });

  router.post("/schedule/confirm", executive, async (_req, res) => {
    const schedule = await withCampaignTransaction(pool, (db, state) =>
      confirmSchedule(db, state, clock),
    );
    res.json({ schedule });
  });

  router.get("/schedule/export", executive, async (_req, res) => {
    const state = await readCampaign(pool);
    const body = await exportScheduleCsv(pool, state);
    res.set({
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition":
        "attachment; filename=\"clubflow-schedule.csv\"; filename*=UTF-8''clubflow-schedule.csv",
    });
    res.status(200).send(body);
  });

  return router;
}
