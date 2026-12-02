# Trọng PA#4 review packet for Trung (`24127576`)

Verified on **2026-12-02** (Asia/Ho_Chi_Minh) on branch `Trọng`.

## Checkpoints & History Audit

| Checkpoint | Revision / Status | Notes |
|---|---|---|
| Base (`pa4` merge) | `c29f02c` | Includes Phúc's platform/auth/campaign/clock slice and Trung's R2/R3/R4 slices. |
| Gate A — Contract deltas (`03`, `06`, `07`) | `491acdb` | Standalone PA#4 fresh-seed prerequisites (`text` blocks), persisted demo clock, confirmation precedence, assessment precedence, S4 note omission. |
| Gate B — Red-first HTTP tests (`interview-setup`, `scheduling`, `assessments` + `red.md`) | **UNTRACKED in working tree (needs commit decision)** | Tests were written and run red against `491acdb` before implementation (`Exit 1`: `21 pass / 13 fail`, all clean HTTP `404` assertions — see [red.md](red.md)). They remain **byte-for-byte unchanged** since that red run, but `b5534ef` was committed before staging them. Flagged explicitly for truthful Gate B / Criterion 10 handling before opening PR into `pa4`. |
| Step 3 — Bounded implementation (`030–032`, seed, repositories, services, routes, `domains.mjs`) | `b5534ef` | Zero modifications to `server/test/`, `docs/api/`, `mock/`, `tools/`, `client/`, or teammates' files. |

## Owned Paths

- **Contracts:** `docs/api/03-interview-setup.md`, `docs/api/06-schedules.md`, `docs/api/07-assessments.md`
- **Migrations & Seed:** `server/db/migrations/030-interview-setup.sql`, `031-schedules.sql`, `032-assessments.sql`; `server/db/demo-interview-setup.mjs`
- **Server Implementation:** `server/src/repositories/{interview-setup,scheduling,assessments}.mjs`, `server/src/services/{interview-setup,scheduling,assessments}.mjs`, `server/src/routes/{interview-setup,scheduling,assessments}.mjs`; minimal wiring in `server/src/domains.mjs`
- **HTTP Tests:** `server/test/{interview-setup,scheduling,assessments}.test.mjs`
- **Evidence:** `checks/pa4/trong/{red.md,review.md,backend-contribution.md,contract-03-isolated.json,contract-06-isolated.json,contract-07-isolated.json}`

## Verification Results

Environment: Windows, Node.js `v24.21.0`, local PostgreSQL 17. Every isolated check used a newly created empty PostgreSQL schema and temp `UPLOAD_DIR`, seeded explicitly via `node db/seed.mjs`, started Express on `PORT=3001`, and stopped Express cleanly afterwards.

| Check | Status | Observed result & evidence |
|---|---|---|
| Gate B red checkpoint (on `491acdb`, before implementation) | **FAIL as expected** | `npm.cmd --prefix server test` exited `1` (`tests 34`, `pass 21`, `fail 13`, `skipped 0`). All 21 existing Phúc/Trung nodes passed; all 13 new Trọng nodes failed cleanly on HTTP `404` assertions. [red.md](red.md) |
| Full server HTTP suite (on `b5534ef`) | **PASS** | `npm.cmd --prefix server test` exited `0` — **`tests 34`, `pass 34`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`** (`7879.82 ms`), zero deprecation warnings. Covers `R5` (first-fit + 4 distinct Unassigned reasons), `R6` (applicant/interviewer/room/partial overlap + half-open adjacency + clear), `R7` (6 confirmation gates + post-confirm locks across all domains + 2 `Promise.all` lock-race subtests), `R8` (pre-confirm/wrong-interviewer/early/validation/duplicate/concurrent-duplicate), `S1`, and `S4` (recursive `A01` note check). |
| Twice-seed idempotency (clean schema) | **PASS** | Running `node db/seed.mjs` twice returned `Seed complete (standard).` both times with identical `seed_profiles` (`accounts`, `applications`, `campaign`, `interview-setup`, `profile`), 5 users/hashes, 3 applications, 2 setup rooms, 2 setup interviewers, and `demo_now = 2026-10-16T10:00:00+07:00`. |
| Isolated replay: `03-interview-setup.md` | **PASS** | Fresh seed → start (`322 ms`) → `contract-check.mjs --only 03-interview-setup.md` exited `0` (**2/2 examples, 0 FAIL, 0 notes**); `--strict-values` also exited `0`. [contract-03-isolated.json](contract-03-isolated.json) |
| Isolated replay: `06-schedules.md` | **PASS** | Fresh seed → start (`386 ms`) → standalone prerequisites (`exec` login; `PATCH /screening/A01` & `A02` Shortlisted; `A03` Rejected) → `contract-check.mjs --only 06-schedules.md` exited `0` (**10/10 examples, 0 FAIL**; only informational note on omitted CSV body). Separate `GET /api/schedule/export` verified `200`, `Content-Type: text/csv; charset=utf-8`, safe `Content-Disposition`, 3 CSV lines (header + A01 + A02), and `A01` internal note absent. [contract-06-isolated.json](contract-06-isolated.json) |
| Isolated replay: `07-assessments.md` | **PASS** | Fresh seed → start (`284 ms`) → standalone prerequisites (`exec` login; screen `A01`/`A02` Shortlisted & `A03` Rejected; generate; assign `A02` to `U-COMMS`/`R202`/`09:20`; save; advance `Open → Closed`; confirm) → `contract-check.mjs --only 07-assessments.md` exited `0` (**5/5 examples, 0 FAIL, 0 notes**). [contract-07-isolated.json](contract-07-isolated.json) |
| `git diff -- server/test docs/api mock` (vs `b5534ef`) | **PASS** | Empty diff on tracked files; zero edits to `docs/api/` or `mock/` after Gate A (`491acdb`). |

## Integration Interfaces Ready for Trung (C5/C6/C7/C11)

1. **`server/src/repositories/interview-setup.mjs`:**
   - `listClubWindows(db)` → `[{ id, startsAt, endsAt }]` (for `GET /api/application-options` and submission availability validation).
2. **`server/src/repositories/assessments.mjs` (re-exported by `server/src/services/assessments.mjs`):**
   - `isAssignedConfirmedInterviewer(db, applicationId, interviewerId)` → `Promise<boolean>` (for `GET /api/applications/:id/cv` Interviewer authorization).
   - `confirmedInterviewProjections(db, campaignId, applicationIds)` → `Promise<Map<applicationId, { date, startsAt, endsAt, roomId, roomName }>>` (for `application.interview` projection on C6/C7).
   - `listConfirmedWithAssessments(db, campaignId)` → `Promise<Array<{ applicationId, positionTitle, applicantName, assessment: { score, feedback, submittedAt } | null }>>` (for C11 `/api/results` and eligibility checks).
3. **`server/src/domains.mjs`:**
   - Already wires `invalidateScheduleDraft` into `createScreeningRouter` so screening decision changes mark any draft schedule unsaved and remove draft assignments when an application leaves `Shortlisted`.
   - Already wires `campaignHooks.afterPublish` to prune removed positions from `interview_setup_interviewer_positions` and invalidate saved draft state.

## NOT RUN (Pending Full Integration)

- Full aggregate `tools/contract-check.mjs` across all 30/30 endpoints (awaits Trung's remaining `GET /application-options`, `GET /applications/:id`, `GET /applications/:id/cv`, `GET /screening`, `GET /screening/export`, and `08-results` routes).
- Full built `client/dist/` C1–C11 Chromium walkthrough, restart-without-seed browser persistence check, responsive/Nu re-checks, and extracted-copy submission ZIP rehearsal (scheduled after Trung's final slice integrates into `pa4`).
- Constrained Linux Node 22-slim / PostgreSQL 17 grading container check (verified on Windows Node `v24.21.0` + PostgreSQL 17).
