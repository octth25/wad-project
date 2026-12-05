import { randomUUID } from "node:crypto";
import { mkdir, open, unlink } from "node:fs/promises";
import { join } from "node:path";
import { Router } from "express";
import { createAuth } from "../middleware/auth.mjs";
import { HttpError, invalid } from "../middleware/errors.mjs";
import { listClubWindows } from "../repositories/interview-setup.mjs";
import { isAssignedConfirmedInterviewer } from "../repositories/assessments.mjs";
import { applicantApplications, applicationDetail } from "../services/application-records.mjs";
import { validateSubmission } from "../services/application-submission.mjs";
import { withCampaignTransaction } from "../services/campaign-state.mjs";
import { publicCvFilename, readPrivateCv } from "../services/cv-storage.mjs";

export function createApplicationRouter({ pool, config, clock }) {
  const router = Router({ caseSensitive: true });
  const applicant = createAuth({ pool, config }).requireRole("Applicant");

  router.get("/application-options", applicant, async (_req, res) => {
    const options = await withCampaignTransaction(pool, async (db, state) => {
      if (!state.published)
        throw new HttpError(404, "CAMPAIGN_NOT_PUBLISHED", "There is no published campaign.");
      return {
        campaignId: state.id,
        date: state.interviewDate,
        windows: await listClubWindows(db),
      };
    });
    res.json(options);
  });

  router.get("/applications/mine", applicant, async (req, res) => {
    const applications = await withCampaignTransaction(pool, (db, state) =>
      applicantApplications(db, state, req.user.id),
    );
    res.json({ applications });
  });

  router.get(
    "/applications/:id",
    createAuth({ pool, config }).requireRole("Executive", "Applicant"),
    async (req, res) => {
      const application = await withCampaignTransaction(pool, (db, state) =>
        applicationDetail(db, state, req.params.id, req.user),
      );
      res.json({ application });
    },
  );

  router.get(
    "/applications/:id/cv",
    createAuth({ pool, config }).authenticate,
    async (req, res) => {
      const cv = await withCampaignTransaction(pool, async (db, state) => {
        const {
          rows: [record],
        } = await db.query(
          `
        SELECT a.applicant_id, c.name, c.storage_key
        FROM applications a JOIN application_cvs c ON c.application_id = a.id
        WHERE a.campaign_id = $1 AND a.id = $2`,
          [state.id, req.params.id],
        );
        if (!record)
          throw new HttpError(404, "APPLICATION_NOT_FOUND", "This application does not exist.");
        const permitted =
          req.user.role === "Executive" ||
          (req.user.role === "Applicant" && record.applicant_id === req.user.id) ||
          (req.user.role === "Interviewer" &&
            state.locked &&
            (await isAssignedConfirmedInterviewer(db, req.params.id, req.user.id)));
        if (!permitted)
          throw new HttpError(403, "FORBIDDEN", "You do not have permission to download this CV.");
        const bytes = await readPrivateCv(config.uploadDir, record.storage_key);
        return { bytes, filename: publicCvFilename(record.name) };
      });
      res.attachment(cv.filename).type("application/pdf");
      // Preserve Express's Unicode encoding and the mock's quoted filename form.
      res.set(
        "Content-Disposition",
        res.get("Content-Disposition").replace(/(;\s*filename=)([^";\s]+)(?=;|$)/, '$1"$2"'),
      );
      res.send(cv.bytes);
    },
  );

  router.post("/applications", applicant, async (req, res) => {
    let createdPath;
    let storageKey;
    let application;
    try {
      application = await withCampaignTransaction(pool, async (db, state) => {
        if (!state.published)
          throw new HttpError(404, "CAMPAIGN_NOT_PUBLISHED", "There is no published campaign.");
        const body = req.body ?? {};
        if (typeof body.positionId !== "string" || !body.positionId.trim()) {
          invalid({ positionId: "Choose a campaign position." });
        }
        const positions = state.published.departments.flatMap(({ positions }) => positions);
        if (!positions.some(({ id }) => id === body.positionId)) {
          throw new HttpError(404, "POSITION_NOT_FOUND", "This position does not exist.");
        }
        const {
          rows: [existing],
        } = await db.query(
          `
          SELECT id FROM applications WHERE applicant_id = $1 AND campaign_id = $2 AND position_id = $3`,
          [req.user.id, state.id, body.positionId],
        );
        if (existing) {
          throw new HttpError(
            409,
            "APPLICATION_ALREADY_EXISTS",
            "An application already exists for this position.",
            {},
            { existingApplicationId: existing.id },
          );
        }
        if (clock.fromState(state).phase !== "Open") {
          throw new HttpError(
            409,
            "APPLICATIONS_NOT_OPEN",
            "This campaign is not accepting new applications.",
          );
        }
        const windows = await listClubWindows(db);
        const submission = validateSubmission(body, req.user, windows);
        const {
          rows: [counter],
        } = await db.query(
          `
          UPDATE application_counters SET next_number = next_number + 1
          WHERE campaign_id = $1 RETURNING next_number - 1 AS number`,
          [state.id],
        );
        if (!counter)
          throw new Error("Initialize application counters before accepting submissions.");
        const id = "A" + String(counter.number).padStart(2, "0");
        storageKey = randomUUID() + ".pdf";
        await mkdir(config.uploadDir, { recursive: true, mode: 0o700 });
        const file = await open(join(config.uploadDir, storageKey), "wx", 0o600);
        createdPath = join(config.uploadDir, storageKey);
        try {
          await file.writeFile(submission.cv.bytes);
        } finally {
          await file.close();
        }
        await db.query(
          `INSERT INTO applications (
          id, applicant_id, campaign_id, position_id, student_name, student_id, student_email,
          submitted_at, motivation, availability_ids
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
          [
            id,
            req.user.id,
            state.id,
            body.positionId,
            submission.student.name,
            submission.student.studentId,
            submission.student.email,
            state.now,
            submission.motivation,
            submission.availabilityIds,
          ],
        );
        await db.query(
          `INSERT INTO application_cvs (application_id, name, media_type, size, storage_key)
          VALUES ($1,$2,$3,$4,$5)`,
          [id, submission.cv.name, submission.cv.mediaType, submission.cv.bytes.length, storageKey],
        );
        return (await applicantApplications(db, state, req.user.id)).find((row) => row.id === id);
      });
    } catch (error) {
      if (createdPath) {
        // A failed COMMIT reply can have an uncertain outcome. Keep any accepted CV.
        try {
          const { rowCount } = await pool.query(
            "SELECT 1 FROM application_cvs WHERE storage_key = $1",
            [storageKey],
          );
          if (!rowCount) await unlink(createdPath);
        } catch {
          console.error("Application CV cleanup could not be completed.");
        }
      }
      throw error;
    }
    res.status(201).json({ application, existing: false });
  });
  return router;
}
