import { Router } from "express";
import { createAuth } from "../middleware/auth.mjs";
import { HttpError, invalid } from "../middleware/errors.mjs";
import { executiveApplication } from "../services/application-records.mjs";
import { requireUnlocked, withCampaignTransaction } from "../services/campaign-state.mjs";
import { screeningCsv, screeningSelection } from "../services/screening-query.mjs";

// The schedule domain can supply this callback through its registry integration.
// It runs inside the campaign transaction only for an actual decision change.
export function createScreeningRouter({ pool, config, invalidateScheduleDraft }) {
  const router = Router({ caseSensitive: true });
  const executive = createAuth({ pool, config }).requireRole("Executive");

  router.get("/screening", executive, async (req, res) => {
    const result = await withCampaignTransaction(pool, (db, state) =>
      screeningSelection(db, state, req.query),
    );
    const { matching, stats, page, pageSize } = result;
    const offset = (page - 1) * pageSize;
    res.json({
      applications: matching.slice(offset, offset + pageSize),
      stats,
      total: matching.length,
      page,
      pageSize,
    });
  });

  router.get("/screening/export", executive, async (req, res) => {
    const { matching } = await withCampaignTransaction(pool, (db, state) =>
      screeningSelection(db, state, req.query, false),
    );
    res
      .set({
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition":
          "attachment; filename=\"clubflow-screening.csv\"; filename*=UTF-8''clubflow-screening.csv",
      })
      .send(screeningCsv(matching));
  });

  router.patch("/screening/:id", executive, async (req, res) => {
    const application = await withCampaignTransaction(pool, async (db, state) => {
      requireUnlocked(state);
      const {
        rows: [current],
      } = await db.query(
        `
        SELECT screening_status, internal_note FROM applications
        WHERE campaign_id = $1 AND id = $2`,
        [state.id, req.params.id],
      );
      if (!current)
        throw new HttpError(404, "APPLICATION_NOT_FOUND", "This application does not exist.");

      const body = req.body ?? {};
      const hasDecision = Object.hasOwn(body, "decision");
      const hasNote = Object.hasOwn(body, "internalNote");
      const fields = {};
      if (!hasDecision && !hasNote) fields.body = "Provide a decision or internal note.";
      if (hasDecision && !["Shortlisted", "Rejected"].includes(body.decision)) {
        fields.decision = "Choose Shortlisted or Rejected.";
      }
      if (
        hasNote &&
        (typeof body.internalNote !== "string" ||
          body.internalNote.length > 2000 ||
          body.internalNote.includes("\u0000") ||
          !body.internalNote.isWellFormed())
      ) {
        fields.internalNote = "Enter an internal note up to 2000 characters.";
      }
      invalid(fields);
      const decision = hasDecision ? body.decision : current.screening_status;
      const note = hasNote ? body.internalNote : current.internal_note;
      await db.query(
        `UPDATE applications SET screening_status = $3, internal_note = $4
        WHERE campaign_id = $1 AND id = $2`,
        [state.id, req.params.id, decision, note],
      );
      if (decision !== current.screening_status) {
        await invalidateScheduleDraft?.(db, {
          campaignId: state.id,
          applicationId: req.params.id,
          previousDecision: current.screening_status,
          decision,
        });
      }
      return executiveApplication(db, state, req.params.id);
    });
    res.json({ application });
  });
  return router;
}
