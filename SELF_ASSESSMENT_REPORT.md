# Self-Assessment Report — PA#3: ClubFlow Full-Flow React Application & Mock API

**Course:** CSC13008 — Web Application Development  
**Project:** ClubFlow — SAB Recruitment 2026  
**Team members:** 24127107 — Lê Đức Phúc; 24127311 — Nguyễn Hải Trọng; 24127576 — Hoàng Quang Trung  
**Assessment target:** branch `pa3` (integrated through commit `7d89b08`, PRs `#18`–`#23`).

## Total self-assessed score: **96 / 100**

This is the team's evidence-based **self-assessment**, not a confirmed instructor grade. It uses the nine PA#3 rubric criteria and point maxima documented in `docs/superpowers/plans/2026-11-25-pa3-team-plan.md`. Every check and file path listed below was verified directly on the current `pa3` checkout before scoring; minor remaining evidence gaps are explicitly deducted and disclosed in Section 5.

---

## 1. Team & Ownership Split

| Member | Student ID | PA#3 Ownership & Deliverables |
|---|---|---|
| **Lê Đức Phúc** | `24127107` | G0–G2 foundation, mock server core (`mock/server.mjs`, `mock/lib/`), shared React shell/auth/API client (`client/src/app/`, `client/src/shared/`, `client/src/api/http.js`), C1–C3 (Public Campaign, Sign-In & Role Routing, Campaign Editor & First-Run Publication), `FRONTEND.md`, full integrated first-run walkthrough (`checks/pa3/phuc/final-validation.md`), default-seed contract check (`checks/pa3/phuc/final-contract-normal.json`), and peer review of Trọng's C4 & C8–C10 (`checks/pa3/phuc/final-review.md`). |
| **Hoàng Quang Trung** | `24127576` | Supplied unmodified course checker (`tools/contract-check.mjs`), C11 per-application contract amendment & mock update (`docs/api/08-results.md`, `mock/routes/results.mjs`), C5/C6 (Applicant Application & Tracking), C7 (Executive Application Review), C11 (Final Results & Applicant Notifications), unit tests (`applicant.test.js`, `screening.test.js`, `results.test.js`), and integrated C1–C11 walkthrough review (`AI-LOG.md`). |
| **Nguyễn Hải Trọng** | `24127311` | C4 (Interview Setup), C8–C9 (Interview Scheduling, Conflict Resolution, Approval & Confirmation Guards), C10 (Interviewer Assigned Interviews, CV Access & Assessments), `ApiError` `applicationIds` propagation fix in `client/src/api/http.js`, unit tests (`trong-features.test.js`), C4/C8–C10 evidence & screenshots (`checks/pa3/trong/`, `screenshots/pa3/trong/`), peer review of Trung's C5/C6/C7/C11 (`checks/pa3/trong/review-trung-c5-c6-c7-c11.md`), `SELF_ASSESSMENT_REPORT.md`, and final release build & ZIP packaging. |

---

## 2. PA#3 Rubric Assessment

| Criterion | Maximum | Claimed | Evidence and rationale |
|---|---:|---:|---|
| **1. Whole main flow (C1–C11)** | 25 | **24** | All 11 steps C1–C11 run end-to-end on one `MOCK_SCENARIO=first-run`, `MOCK_MODE=normal` process without terminal resets (`checks/pa3/phuc/final-validation.md`, `checks/pa3/phuc/final-first-run.json`, 114 browser API responses across 4 demo accounts). Independent A01/A02 applications, Fix-these rules, C7 → C8 handoff, C9 confirmation blockers (naming pending/conflicting/unassigned `applicationIds`), post-C9 read-only locks across C3/C4/C7/C8–C9, C10 assigned-only CV/assessment isolation, and C10 → C11 per-application result publication & notifications are verified. **Deduction (-1):** Final extracted-ZIP smoke test is pending the packaging step right after this report. |
| **2. Routing, auth & shared state** | 10 | **10** | Uses React Router `BrowserRouter`, one `AuthContext`, shared `request()` helper (`client/src/api/http.js`), and `RouteGuard`. Verified direct URL opening across 19 routes (including `*` NotFound), browser reload, Back navigation, signed-out return-path preservation, wrong-role denial, cross-interviewer `403` isolation, session keying across account switches (`int-content` ↔ `int-comms`), and in-place mutation state updates without `window.location.reload()` (`checks/pa3/phuc/c2-auth.md`, `checks/pa3/phuc/final-validation.md`, `checks/pa3/trong/c4-c8-c9-c10-checks.md`). |
| **3. API, loading, error & empty states** | 10 | **10** | All C1–C11 screens fetch domain data strictly through documented relative `/api/...` endpoints with Vite dev/preview proxies and zero hardcoded domain fallbacks. All four `MOCK_MODE`s (`normal`, `slow` loading state, `error` + in-place `Retry` without page reload after switching back to `normal`, and `empty` with `0` counts and explicit empty states) are verified across the screens (`checks/pa3/phuc/c1-campaign.md`–`c3-campaign.md`, `checks/pa3/trong/c4-c8-c9-c10-checks.md`, `checks/pa3/trong/review-trung-c5-c6-c7-c11.md`). |
| **4. Forms & validation** | 10 | **10** | Client-side boundary validation, dotted API `400` field-error mapping linked via `aria-invalid`/`aria-describedby`, input retention on failure, and pending-submit double-click guards are implemented and tested across C2 login, C3 campaign builder, C4 interview setup, C5 application form (300/301 words, 5 MiB PDF, canonical base64), C7 notes/decisions, C8 parameters & row assignment, C10 assessment (score `1..5`, feedback `1..2000` chars), and C11 per-application result recording (`npm --prefix client test` `23/23` passing + Chromium evidence). |
| **5. Contract & mock** | 15 | **15** | Contract-first Git history (`docs/api/` committed before `mock/` and client consumers), dependency-free Node mock (`mock/server.mjs`), `## Changes` logs maintained, and unmodified course checker (`tools/contract-check.mjs`). Fresh default-seed run passes **`49/49` examples covering `30/30` endpoints with `0` FAIL lines** (`checks/pa3/phuc/final-contract-normal.json`). Mock integration suite (`node --test mock/tests/server.test.mjs`) passes **`3/3` scenarios** (`seeded` lifecycle, 4 mock modes + restart-safe tokens, and `first-run` end-to-end). |
| **6. Responsive, semantic & valid HTML** | 5 | **4** | C1–C11 verified in Chromium at `360px`, `768px`, and `1280px` with zero horizontal page overflow, `>= 44px` standalone tap targets, single `<h1>`, 4 semantic landmarks, visible `<label htmlFor>`, and **`0` errors / `0` warnings** in Nu HTML Checker across C1–C3 (`checks/pa3/phuc/`), C4/C8–C9/C10 (`checks/pa3/trong/c4-c8-c9-c10-checks.md`), and C5/C6/C7/C11 (`checks/pa3/trong/review-trung-c5-c6-c7-c11.md`). **Deduction (-1):** Committed full-page PNG screenshots cover Phúc (`screenshots/pa3/phuc/`, 9 PNGs) and Trọng (`screenshots/pa3/trong/`, 12 PNGs), while PNG captures for Trung's screens (C5/C6, C7, C11) are not committed under `screenshots/pa3/trung/`. |
| **7. Brief & rules file** | 10 | **9** | Root `AGENTS.md` clearly separates PA#3 and PA#2 rules, contract-first boundaries, never-list constraints, and verification requirements. Root `brief.md` documents chronological PA#3 prompts for all three members (Phúc, Trung, Trọng). **Deduction (-1):** Trọng's prompt blocks in `brief.md` record concise prompt summaries rather than every formatting bullet verbatim, and one local note mentioned in Trung's log (`checks/pa3/integrated-first-run-a3f439f.md`) remained untracked (superseded by committed `checks/pa3/phuc/final-validation.md`). |
| **8. AI usage log** | 10 | **9** | Root `AI-LOG.md` preserves PA#2 above and logs PA#3 chronologically across all three members using the 6-field structure (`Tool`, `Asked for`, `Kept`, `Changed`, `Rejected`, `By hand` / `Verification`), including real defects caught by checks and fixed (return-path normalization, sign-out redirect race, demo password sync, C4 select clipping, W3C Nu `aria-labelledby` on `<div>`, `.panel` specificity, schedule table wrapping, and `http.js` `applicationIds` propagation). **Deduction (-1):** Two of the three circular peer reviews are committed as dedicated markdown reports (`checks/pa3/phuc/final-review.md` and `checks/pa3/trong/review-trung-c5-c6-c7-c11.md`); Trung's verification of Phúc's C1–C3 handoff is recorded inside `AI-LOG.md` rather than a separate file under `checks/pa3/trung/`. |
| **9. Commit history** | 5 | **5** | Clean multi-author commit history on `pa3` across member branches (`Phúc`, `Trung`, `Trọng`) and PRs `#18`–`#23`, preserving contract → mock → client ordering and truthful authorship without squashing or fabricated fix commits. |
| **Total** | **100** | **96** | **24 + 10 + 10 + 10 + 15 + 4 + 9 + 9 + 5 = 96.** |

---

## 3. PA#3 Requirements & Coverage Matrix

| Area | Status | Verified Coverage |
|---|---|---|
| **API Contract & Mock** | **PASS** | `node tools/contract-check.mjs --base http://localhost:3001` on fresh default seed: `49/49` examples, `30/30` endpoints, `0` FAIL lines (`checks/pa3/phuc/final-contract-normal.json`). `node --test mock/tests/server.test.mjs`: `3/3` scenarios passed on current `pa3` HEAD. |
| **C1–C3 (Public, Auth, Campaign Editor)** | **PASS** | Public `/campaign`, `/login` with internal return path, 3 role homes (`/executive`, `/applicant`, `/interviewer`), NotFound `*`, `/executive/campaign` draft/preview/publish/demo-clock, and `MOCK_SCENARIO=first-run` creation (`checks/pa3/phuc/c1-campaign.md`, `c2-auth.md`, `c3-campaign.md`, `final-validation.md`). |
| **C4 (Interview Setup)** | **PASS** | `/executive/interview-setup` loads `GET /api/interview-setup` + `GET /api/campaign` (published positions & read-time lock), supports `first-run` and `seeded` scenarios, validates fields and maps `400` errors, distinguishes `409 CAMPAIGN_NOT_PUBLISHED` from `409 SCHEDULE_LOCKED`, and locks read-only post-C9 (`checks/pa3/trong/c4-c8-c9-c10-checks.md`, `checks/pa3/phuc/final-review.md`). |
| **C5–C6 (Applicant Flow)** | **PASS** | `/positions/:positionId/apply`, `/applications`, `/applications/:id` verify PDF/word boundaries, duplicate `200` opening existing record, independent A01/A02/A03 tracking, authenticated PDF CV download, and zero leakage of Executive notes or unpublished results (`checks/pa3/trong/review-trung-c5-c6-c7-c11.md`, `checks/pa3/phuc/final-validation.md`). |
| **C7 & C7 → C8 Handoff** | **PASS** | `/executive/applications` and `/executive/applications/:id` verify campaign stats, URL-backed search/filter/sort/pagination, full-match CSV export, simultaneous list + drawer readability, independent notes/decisions, enabled `Chuyển sang lập lịch phỏng vấn` link to `/executive/schedule` (`scheduleAvailable: true`), and post-C9 read-only lock (`checks/pa3/trong/review-trung-c5-c6-c7-c11.md`). |
| **C8–C9 (Scheduling & Confirmation)** | **PASS** | `/executive/schedule` verifies draft generation, API-derived counts, submit-only search/filter without per-keystroke spam, `.schedule-page__table-wrapper` (`overflow-x: auto`), Edit/Resolve/+ Assign Slot/Clear, conflict detection (including A01/A02 shared-applicant overlap), Save Changes, CSV export, C9 confirmation blocker display preserving `error.applicationIds` via `client/src/api/http.js` (with `44px` links to review pending applications), and post-C9 `Confirmed` read-only state (`checks/pa3/trong/c4-c8-c9-c10-checks.md`, `checks/pa3/phuc/final-review.md`). |
| **C10 & C10 → C11 Handoff** | **PASS** | `/interviewer/interviews` and `/interviewer/interviews/:id` enforce session isolation (`int-content` ↔ `int-comms`), pre-confirmation empty/`404` states, cross-interviewer `403` isolation, assigned-only PDF CV downloads, `409 INTERVIEW_NOT_FINISHED` input retention, `409 ASSESSMENT_EXISTS` refresh, and `201 Created` in-place read-only transition feeding C11 (`checks/pa3/trong/c4-c8-c9-c10-checks.md`, `checks/pa3/phuc/final-review.md`). |
| **C11 (Results & Notifications)** | **PASS** | `/executive/results` and `/notifications` verify per-application `Pass`/`Fail` recording (`PUT /api/results/:id`) and independent publication (`POST /api/applications/:id/result/publish`), exclusion of CV-rejected applications (`A03`), idempotent retries, and Applicant notifications linking to C6 details without leaking unpublished drafts or internal notes (`checks/pa3/trong/review-trung-c5-c6-c7-c11.md`, `checks/pa3/phuc/final-validation.md`). |
| **4 Mock Modes & Responsive/Nu** | **PASS** | `normal`, `slow`, `error` (+ `Retry` without reload), and `empty` (`0` counts) verified across C1–C11; `360px`/`768px`/`1280px` zero-overflow, `>= 44px` tap targets, and `0`-error Nu HTML Checker validation verified across all screens. |
| **Documentation & Collaboration** | **PASS** | `FRONTEND.md`, `AGENTS.md`, `brief.md`, `AI-LOG.md`, and peer-review records (`checks/pa3/phuc/final-review.md`, `checks/pa3/trong/review-trung-c5-c6-c7-c11.md`) updated and committed on `pa3`. |

---

## 4. Verified Evidence Index (Existing Files on `pa3`)

### Latest Automated Command Results (Run on `pa3` HEAD `7d89b08`)
- `npm --prefix client test` → **PASS** (`23/23` unit tests passed, `0` failures, `369 ms`).
- `npm --prefix client run build` → **PASS** (`vite v7.3.8`, `92` modules transformed; emitted `client/dist/index.html` `0.40 kB`, `client/dist/assets/index-nNsrhCVP.css` `22.79 kB`, `client/dist/assets/index-Dufs_Wt5.js` `345.11 kB`).
- `node --test mock/tests/server.test.mjs` → **PASS** (`3/3` scenarios passed, `0` failures).
- `git diff -- docs/api mock client/src` → **PASS** (empty diff).

### Check Reports & Logs (`checks/pa3/`)
- Baseline gate checks:
  - `checks/pa3/README.md`
  - `checks/pa3/contract-normal.json`, `checks/pa3/contract-normal.txt`
  - `checks/pa3/mock-integration.txt`, `checks/pa3/mock-normal.txt`
- Phúc's checks & peer review (`checks/pa3/phuc/`):
  - `checks/pa3/phuc/client-foundation.md`
  - `checks/pa3/phuc/c1-campaign.md`
  - `checks/pa3/phuc/c2-auth.md`
  - `checks/pa3/phuc/c3-campaign.md`, `checks/pa3/phuc/c3-contract-normal.json`
  - `checks/pa3/phuc/final-validation.md`, `checks/pa3/phuc/final-first-run.json`, `checks/pa3/phuc/final-contract-normal.json`
  - `checks/pa3/phuc/final-review.md` (Phúc's peer review of Trọng's C4 & C8–C10)
- Trọng's checks & peer review (`checks/pa3/trong/`):
  - `checks/pa3/trong/c4-c8-c9-c10-checks.md`
  - `checks/pa3/trong/trong-verification-summary.json`
  - `checks/pa3/trong/review-trung-c5-c6-c7-c11.md` (Trọng's peer review of Trung's C5/C6, C7 & C11)

### Screenshots (`screenshots/pa3/`, `deviceScaleFactor: 1`)
- Phúc (`screenshots/pa3/phuc/` — 9 PNGs):
  - `screenshots/pa3/phuc/c1-campaign-360.png`, `c1-campaign-768.png`, `c1-campaign-1280.png`
  - `screenshots/pa3/phuc/c2-sign-in-360.png`, `c2-sign-in-768.png`, `c2-sign-in-1280.png`
  - `screenshots/pa3/phuc/c3-campaign-editor-360.png`, `c3-campaign-editor-768.png`, `c3-campaign-editor-1280.png`
- Trọng (`screenshots/pa3/trong/` — 12 PNGs):
  - `screenshots/pa3/trong/c4-interview-setup-360.png`, `c4-interview-setup-768.png`, `c4-interview-setup-1280.png`
  - `screenshots/pa3/trong/c8-c9-schedule-360.png`, `c8-c9-schedule-768.png`, `c8-c9-schedule-1280.png`
  - `screenshots/pa3/trong/c10-interviews-360.png`, `c10-interviews-768.png`, `c10-interviews-1280.png`
  - `screenshots/pa3/trong/c10-interview-detail-360.png`, `c10-interview-detail-768.png`, `c10-interview-detail-1280.png`

---

## 5. Honest Limitations, Caveats & Remaining Packaging Step

1. **Missing teammate screenshot/check folders (`screenshots/pa3/trung/`, `checks/pa3/trung/`):** Trung's C5/C6, C7, and C11 features are thoroughly verified in `AI-LOG.md`, `checks/pa3/phuc/final-validation.md`, and `checks/pa3/trong/review-trung-c5-c6-c7-c11.md` (including `0`-error Nu validation and `360`/`768`/`1280` overflow checks), but no separate `checks/pa3/trung/` directory or PNG captures under `screenshots/pa3/trung/` are committed on `pa3`.
2. **Non-blocking UX polish noted in peer review (`checks/pa3/trong/review-trung-c5-c6-c7-c11.md`):** On C7 (`ReviewPage.jsx`), the enabled C7 → C8 handoff `<Link>` sits directly above the lock notice/filter bar without the `.review-handoff` bottom-margin wrapper used in its disabled state; and `<select>` controls in C7/C11 (`review.css`, `results.css`) use uniform `0.5rem` padding rather than extra right clearance for long Vietnamese labels. Neither causes clipping or overflow.
3. **Final ZIP packaging & extracted-package check:** As noted in `FRONTEND.md` (`## Not done`), creating the submission archive (`24127107-24127311-24127576_96.zip` containing `.git/` and fresh `client/dist/`, excluding `node_modules/`, `.env`, and temp files) and running the extracted-ZIP smoke test remain to be executed immediately after committing this report.
4. **Root PA#2 files preserved:** Root `index.html`, `review.html`, `schedule.html`, `styles.css`, `PROTOTYPE.md`, `checks/`, `screenshots/`, and `apps/` remain intact from PA#2 alongside the standalone PA#3 app in `client/` and `mock/`.
