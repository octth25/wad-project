import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { demoData } from "./demo-data.mjs";
import { campaignId } from "../src/services/campaign-state.mjs";

export const demoApplicationsSeed = {
  id: "applications",
  async apply({ db, config, profile, seedFiles }) {
    const fixture = demoData(profile);
    await db.query("INSERT INTO application_counters (campaign_id, next_number) VALUES ($1, $2)", [
      campaignId,
      fixture.nextApplicationNumber,
    ]);
    if (!fixture.applications.length) return;

    const cv = await readFile(fixture.cv.source);
    for (const application of fixture.applications) {
      let storageKey;
      if (seedFiles) {
        storageKey = await seedFiles.write(cv);
      } else {
        storageKey = `seed/${campaignId}/${application.id}.pdf`;
        const destination = join(config.uploadDir, storageKey);
        await mkdir(dirname(destination), { recursive: true });
        await writeFile(destination, cv, { mode: 0o600 });
      }
      await db.query(
        `INSERT INTO applications (
        id, applicant_id, campaign_id, position_id, student_name, student_id, student_email,
        submitted_at, motivation, availability_ids, screening_status, internal_note
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
        [
          application.id,
          application.applicantId,
          campaignId,
          application.positionId,
          application.student.name,
          application.student.studentId,
          application.student.email,
          application.submittedAt,
          application.motivation,
          application.availabilityIds,
          application.screeningStatus,
          application.internalNote,
        ],
      );
      await db.query(
        `INSERT INTO application_cvs (application_id, name, media_type, size, storage_key)
        VALUES ($1,$2,$3,$4,$5)`,
        [application.id, fixture.cv.name, fixture.cv.mediaType, cv.length, storageKey],
      );
    }
  },
};
