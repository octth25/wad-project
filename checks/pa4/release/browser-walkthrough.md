# PA#4 Integrated Verification & Browser Walkthrough (`e2e6c03`)

- **Verifier:** Nguyễn Hải Trọng (`24127311`)
- **Date:** 2026-12-05 (Asia/Ho_Chi_Minh)
- **Branch & Revision:** `Trọng` at `e2e6c03` (`docs(pa4): add Server Never List to AGENTS.md and complete Trong PA4 docs and logs`)
- **Environment:** Windows, Node.js `v24.21.0`, PostgreSQL `18.4`, Google Chrome `158.0.8127.108` (headless CDP, external browser requests blocked via `Fetch.enable`).
- **Machine-readable trace:** [browser-walkthrough.json](browser-walkthrough.json)

---

## 1. Automated Suites & Seed Idempotency (Phase 1)

| Check | Command | Exit | Observed Result |
|---|---|---:|---|
| Server HTTP suite | `npm.cmd --prefix server test` | `0` | **`76/76` passed**, `0` failed, `0` skipped, `0` cancelled (`15.01 s`), including new `R6 empty assignment payload returns all required field errors`. |
| Client unit suite | `npm.cmd --prefix client test` | `0` | **`28/28` passed**, `0` failed, `0` skipped (`0.38 s`). |
| Client production build | `npm.cmd --prefix client run build` | `0` | `92` modules built into `client/dist/` (`0.40 kB` HTML, `22.79 kB` CSS, `346.08 kB` JS in `1.10 s`). |
| Twice-seed idempotency | `npm.cmd --prefix server run seed` (×2 on clean isolated schema) | `0` | Both runs printed `Seed complete (standard).` with identical logical state: `5` users, `A01:Pending`, `A02:Pending`, `A03:Pending`, `A01` note `"Executive only: review Student A's writing sample."`, `demo_now = 2026-10-16T10:00:00+07:00`, `next_number = 4`. |

---

## 2. Independent Fresh-Seed & Aggregate Contract Replays (`tools/contract-check.mjs`)

Every isolated file below ran on its own fresh schema (`stop Express → npm run seed → start Express on port 3001 → node tools/contract-check.mjs --base http://localhost:3001 --repo . --only <file>`). Runtime JWT values in `01-auth.md` notes are redacted.

| Replay | Prerequisite Setup | Result | Exit | Report |
|---|---|---|---:|---|
| `01-auth.md` | None (direct fresh seed) | **5/5 PASS** (`386 ms` boot) | `0` | [contract-01-isolated.json](contract-01-isolated.json) |
| `02-campaigns.md` | None (direct fresh seed) | **6/6 PASS** (`532 ms` boot) | `0` | [contract-02-isolated.json](contract-02-isolated.json) |
| `03-interview-setup.md` | None (direct fresh seed) | **2/2 PASS** (`362 ms` boot) | `0` | [contract-03-isolated.json](contract-03-isolated.json) |
| `04-applications.md` | None (direct fresh seed) | **6/6 PASS** (`354 ms` boot) | `0` | [contract-04-isolated.json](contract-04-isolated.json) |
| `05-screening.md` | Prepared `A04` via `POST /api/applications` (`201`) | **6/6 PASS** (`351 ms` boot) | `0` | [contract-05-isolated.json](contract-05-isolated.json) |
| `06-schedules.md` | None (direct fresh seed; self-contained via `e590a9b`) | **13/13 PASS** (`347 ms` boot) | `0` | [contract-06-isolated.json](contract-06-isolated.json) |
| `07-assessments.md` | None (direct fresh seed; self-contained via `e590a9b`) | **13/13 PASS** (`350 ms` boot) | `0` | [contract-07-isolated.json](contract-07-isolated.json) |
| `08-results.md` | Prepared confirmed `A01`/`A02`, `PostInterview`, and both assessments via HTTP | **10/10 PASS** (`376 ms` boot) | `0` | [contract-08-isolated.json](contract-08-isolated.json) |
| **Aggregate (single fresh seed)** | None (default `contract-check.mjs` across all files) | **53/61 (8 FAIL), 30/30 endpoints covered** | `1` | [contract-aggregate.json](contract-aggregate.json) |

**Honest Aggregate Conflict Note:** In the single-seed aggregate run, `01` through `06` passed completely (leaving the schedule **Confirmed** and locked at the end of `06-schedules.md`). The first failure was **`07-assessments.md:15` (`PATCH /api/screening/A01` expected `200`, actual `409 SCHEDULE_LOCKED`)**, and all 8 failures were exclusively the 8 executable standalone setup blocks added to `07-assessments.md` in `e590a9b`. All 5 original `07-assessments.md` examples and all 10 `08-results.md` examples passed, and `30/30` endpoints were covered. No `409` confirmation lock was weakened.

---

## 3. Built `client/dist/` vs. Real Express C1–C11 Walkthrough (Phase 2)

Served built `client/dist/` via Vite preview (`http://127.0.0.1:4173`, proxying `/api` to `http://127.0.0.1:3001`) from one fresh standard seed with external network requests blocked (`blockedExternalRequests: 0`, `uncaughtErrors: 0`).

| Step | Verified Behavior in Chrome `158.0.8127.108` | Evidence |
|---|---|---|
| **C1** | `/campaign` rendered published `SAB Recruitment 2026` from Express. | Passed |
| **C2–C3** | `exec` signed in, edited title to `"SAB Recruitment 2026 — PA4 Live"`, saved draft, opened in-page preview, returned, published, and verified updated title on public `/campaign` while preserving `A01–A03`. | Passed |
| **C4** | `/executive/interview-setup` loaded `2026-11-05` catalog/setup, saved (`PUT /api/interview-setup`), and persisted after full page reload. | [c4-interview-setup-1280.png](../../../screenshots/pa4/c4-interview-setup-1280.png) |
| **C5–C6 (`studentA`)** | Duplicate `content` submission (`409 APPLICATION_ALREADY_EXISTS`) opened `/applications/A01` with `A01` internal note hidden; new `events` submission with `mock/data/demo-cv.pdf` created `/applications/A04` (`201`). | Passed |
| **C6 (`studentB`)** | `studentB` opened owned `/applications/A03` and was refused access (`403`) on `/applications/A01` with zero note leakage. | Passed |
| **C7** | `exec` viewed `A01`'s seeded internal note (`"Executive only: review Student A's writing sample."`), shortlisted `A01` & `A02`, rejected `A04`, and left `A03` `Pending` to test C9 blocker display. | Passed |
| **C8–C9** | Generated draft (`2 Proposed`); moved `A02` to `09:00` (`R202`) verifying `Conflict` on both `A01` & `A02` with `"Overlapping applicant."`; cleared `A02` verifying `Unassigned` (`"No slot has been selected."`) while keeping `Shortlisted`; reassigned `A02` (`09:20`, `R202`), saved, advanced `Open → Closed`, attempted confirm and verified UI displayed blocking application **`A03`** with review link; rejected `A03`, re-saved draft, confirmed (`200 Confirmed`), and verified read-only lock on C8 & C4. | [c8-schedule-conflict-1280.png](../../../screenshots/pa4/c8-schedule-conflict-1280.png) · [c8-schedule-unassigned-1280.png](../../../screenshots/pa4/c8-schedule-unassigned-1280.png) · [c9-confirm-blocker-1280.png](../../../screenshots/pa4/c9-confirm-blocker-1280.png) · [c9-schedule-confirmed-1280.png](../../../screenshots/pa4/c9-schedule-confirmed-1280.png) |
| **C10** | `int-content` saw only `A01`, loaded `A01` CV PDF blob, received `409 INTERVIEW_NOT_FINISHED` in UI before `PostInterview`, and got `403` on `/interviewer/interviews/A02`. After `exec` advanced `Closed → PostInterview`, `int-content` (`A01`, `5/5`) and `int-comms` (`A02`, `3/5`) submitted once (`201`) and transitioned to read-only recorded views with zero note leakage. | [c10-assessment-recorded-1280.png](../../../screenshots/pa4/c10-assessment-recorded-1280.png) |
| **C11** | `exec` saved & published `A01` (`Pass`) and `A02` (`Fail`) independently; `studentA` saw notifications linking to `/applications/A01` and `/applications/A02`; `studentB` saw zero notifications. | [c11-results-published-1280.png](../../../screenshots/pa4/c11-results-published-1280.png) |

---

## 4. Restart-Without-Seed Persistence & Responsive Checks

- **Restart-without-seed (`PASS`):** Stopped Express completely and started a fresh `node src/index.mjs` process **without** running `seed`:
  - `exec` `/executive/campaign` retained `"SAB Recruitment 2026 — PA4 Live"`, `PostInterview` (`2026-11-06`), and `locked: true`.
  - `exec` `/executive/schedule` retained `Confirmed` (`A01`, `A02`); `/executive/results` retained published `Pass`/`Fail`.
  - `studentA` `/applications/A04` retained uploaded `demo-cv.pdf` (`GET /api/applications/A04/cv` returned `200`, `application/pdf`, `600` bytes, `%PDF-` header).
  - `int-content` `/interviewer/interviews/A01` retained recorded assessment (`5/5`, `"Strong preparation."`).
- **Responsive layout (`360px`, `768px`, `1280px`):** `12/12` viewport checks across `/executive/interview-setup`, `/executive/schedule`, `/executive/results`, and `/interviewer/interviews/A01` passed with `scrollWidth <= clientWidth` (`0` overflows). Captured [c9-schedule-confirmed-360.png](../../../screenshots/pa4/c9-schedule-confirmed-360.png) and [c10-assessment-360.png](../../../screenshots/pa4/c10-assessment-360.png).
- **Rendered Nu / Accessibility scope note:** No C4/C8–C10 client JSX/CSS files changed during PA#4; PA#3 rendered Nu (`0` errors) and Accessibility checks remain valid for unchanged C4/C8–C10 screens, while Phúc's modified PA#4 expired-login screen was verified at `360/768/1280px` with accessibility labels and `44px` controls in [checks/pa4/phuc/2026-12-04/browser.json](../phuc/2026-12-04/browser.json). Rendered W3C Nu was **not rerun** on `e2e6c03`.
