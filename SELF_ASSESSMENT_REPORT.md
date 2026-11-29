# Self-Assessment Report — PA#3: ClubFlow Full-Flow React Application & Mock API

**Course:** CSC13008 — Web Application Development

**Project:** ClubFlow — SAB Recruitment 2026

**Team members:** 24127107 — Lê Đức Phúc, 24127311 — Nguyễn Hải Trọng, 24127576 — Hoàng Quang Trung

**Assessment baseline:** `pa3` at `d2a61d0a53bfd4db29441c52b367ea52383a3072` on November 29, 2026, before the Phase 2 documentation edits. The assessment covers the integrated application, mock, contract, and tracked evidence through PR #25, including PR #24’s documentation corrections and PR #25’s C7 Retry and handoff spacing fixes.

## Total self-assessed score: **95 / 100**

This is the team's self-assessment under the nine criteria in the course PA#3 rubric. The [team plan](docs/superpowers/plans/2026-11-25-pa3-team-plan.md) records the ownership split. The automated reruns below were performed on the assessment baseline. The linked browser, Nu and screenshot reports retain the dates and revisions of their original runs.

## 1. Team & ownership

| Member | Student ID | PA#3 scope and evidence |
|---|---|---|
| **Lê Đức Phúc** | `24127107` | G0–G2, shared client and mock foundations, C1–C3, [frontend handoff](FRONTEND.md), [integrated first-run walkthrough](checks/pa3/phuc/final-validation.md), and [peer review of C4 and C8–C10](checks/pa3/phuc/final-review.md). |
| **Hoàng Quang Trung** | `24127576` | C5–C7 and C11, including the [per-application results contract](docs/api/08-results.md), [mock implementation](mock/routes/results.mjs), and [Lead's integrated verification](AI-LOG.md#pa3-integrated-walkthrough-a3f439f). See the [peer review of Trung's features](checks/pa3/trong/review-trung-c5-c6-c7-c11.md). |
| **Nguyễn Hải Trọng** | `24127311` | C4 and C8–C10, including confirmation blockers and the shared [API error helper](client/src/api/http.js), [feature checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), and [peer review of Trung's features](checks/pa3/trong/review-trung-c5-c6-c7-c11.md). Owns final release packaging. |

## 2. PA#3 rubric assessment

| Criterion | Maximum | Claimed | Evidence and rationale |
|---|---:|---:|---|
| **1. Whole main flow (C1–C11)** | 25 | **24** | The headless Chrome walkthrough used one normal `first-run` mock from first publication through independent A01/A02 outcomes. It reached C5 after sign-in, moved from C7 into C8, exercised C9 blockers and read-only states, restricted C10 to assigned interviews and made C11 publication per application. The extracted-ZIP smoke test covered direct routes and C7 Retry. [Walkthrough](checks/pa3/phuc/final-validation.md), [114 browser API responses](checks/pa3/phuc/final-first-run.json), [ZIP verification](#5-remaining-checks-and-limitations). |
| **2. Routing, auth & shared state** | 10 | **10** | BrowserRouter, one AuthContext, shared API requests and role guards. Evidence covers 19 direct route examples (including not-found), reload, Back, sign-in return, wrong-role denial and in-place updates. [C2 checks](checks/pa3/phuc/c2-auth.md), [integrated walkthrough](checks/pa3/phuc/final-validation.md), [C10 isolation checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [shared request helper](client/src/api/http.js). |
| **3. API loading, error & empty states** | 10 | **10** | Feature checks exercised normal, slow, error and empty modes, including in-place Retry, empty messages and zero counts. Recorded checks are grouped by feature. [Campaign browsing](checks/pa3/phuc/c1-campaign.md), [sign-in](checks/pa3/phuc/c2-auth.md), [campaign editor](checks/pa3/phuc/c3-campaign.md), [interview features](checks/pa3/trong/c4-c8-c9-c10-checks.md), [applicant, review and results](checks/pa3/trong/review-trung-c5-c6-c7-c11.md), [C7 coordinated Retry](AI-LOG.md#november-29-2026--c7-coordinated-retry-base-1d5c6ae). |
| **4. Forms & validation** | 10 | **10** | Required-field and limit checks, accessible field errors, preserved input after failures and pending-submit guards. Tested examples include campaign quotas, the PDF and 300-word boundaries, internal notes, assessment scores and per-application result saves. [Client tests](client/tests/), [C3 checks](checks/pa3/phuc/c3-campaign.md), [C4/C8–C10 checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [C5–C7/C11 review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md). |
| **5. Contract & mock** | 15 | **15** | Contract-first history, an indexed API, resource change logs and a dependency-free mock. The original checker passed **49/49 examples** and covered **30/30 endpoints** on the default seed. The mock test suite passed **3/3** scenarios. [Contract index](docs/api/README.md), [mock server](mock/server.mjs), [course checker](tools/contract-check.mjs), [recorded checker JSON](checks/pa3/phuc/final-contract-normal.json), [mock tests](mock/tests/server.test.mjs). |
| **6. Responsive, semantic & valid HTML** | 5 | **4** | Feature reports cover the 360/768/1280 px layout and tap-target checks and document zero Nu errors and warnings for the rendered screens they checked. The November 29 audit did not rerun the entire route/viewport matrix or Nu. A separate screenshot set for Trung's screens is not committed. [C1](checks/pa3/phuc/c1-campaign.md), [C2](checks/pa3/phuc/c2-auth.md), [C3](checks/pa3/phuc/c3-campaign.md), [interview features](checks/pa3/trong/c4-c8-c9-c10-checks.md), [applicant, review and results](checks/pa3/trong/review-trung-c5-c6-c7-c11.md). |
| **7. Brief & rules file** | 10 | **9** | The rules define the contract-first boundary, React stack and verification. The brief preserves available original prompts, including Phúc’s recorded messages and Trung’s actual dispatches. Some original supporting instructions and attachments are missing from the verbatim record. [Rules](AGENTS.md), [prompt brief](brief.md). |
| **8. AI usage log** | 10 | **9** | The log retains task-level prompts, accepted changes, fixes and verification. Concrete examples include return-path handling, the sign-out redirect race, demo password synchronization, Nu markup and display of C9's blocking application IDs. Lead's integrated run is recorded in the log. [AI log](AI-LOG.md), [Lead's integrated walkthrough](AI-LOG.md#pa3-integrated-walkthrough-a3f439f), [Phúc's walkthrough](checks/pa3/phuc/final-validation.md). |
| **9. Commit history** | 5 | **4** | The original history shows contract → mock → client for C3 ([contract](https://github.com/octth25/wad-project/commit/2a8aa2e), [mock](https://github.com/octth25/wad-project/commit/380283d), [client](https://github.com/octth25/wad-project/commit/3a6d156)) and C11 ([contract](https://github.com/octth25/wad-project/commit/e08a3e0), [mock](https://github.com/octth25/wad-project/commit/671edc5), [client](https://github.com/octth25/wad-project/commit/c2700aa)). The final evidence commits were regrouped after the review and do not count as separate implementation checkpoints. A pre-request checkpoint was not verified for every task. |
| **Total** | **100** | **95** | **24 + 10 + 10 + 10 + 15 + 4 + 9 + 9 + 4 = 95.** |

## 3. Route and feature coverage

| Steps | Representative routes and behavior | Evidence |
|---|---|---|
| **C1–C3** | `/campaign`, `/login`, the three role homes and `/executive/campaign`. First publication, a saved draft and its in-page preview, then an updated public campaign. | [C1 checks](checks/pa3/phuc/c1-campaign.md), [C2 checks](checks/pa3/phuc/c2-auth.md), [C3 checks](checks/pa3/phuc/c3-campaign.md) |
| **C4** | `/executive/interview-setup`. Qualified Interviewer assignments, availability, rooms, one duration and the confirmed-schedule lock. | [Trọng's checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [Phúc's review](checks/pa3/phuc/final-review.md) |
| **C5–C6** | `/positions/content/apply`, `/applications` and `/applications/A01`. Applicant sign-in return, independent submissions, duplicate recovery, tracking, PDF and ownership limits. | [Peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md), [full walkthrough](checks/pa3/phuc/final-validation.md) |
| **C7** | `/executive/applications` and `/executive/applications/A01`. List and drawer, filters, CSV, independent screening, coordinated Retry and handoff to scheduling. | [Peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md), [C7 Retry regression check](AI-LOG.md#november-29-2026--c7-coordinated-retry-base-1d5c6ae) |
| **C8–C9** | `/executive/schedule`. Generate, edit, resolve and save, identify blocking applications, confirm and enforce read-only state. | [Trọng's checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [Phúc's review](checks/pa3/phuc/final-review.md) |
| **C10** | `/interviewer/interviews` and `/interviewer/interviews/A01`. Confirmed assigned interviews, assigned-only PDF, assessment timing and duplicate protection. | [Trọng's checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [Phúc's review](checks/pa3/phuc/final-review.md) |
| **C11** | `/executive/results` and `/notifications`. Show assessed shortlisted applications, publish each saved result independently and link notifications to the corresponding C6 records. | [Peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md), [full walkthrough](checks/pa3/phuc/final-validation.md) |

## 4. Verification and evidence

### Automated reruns on `d2a61d0` (November 29, 2026)

| Command | Exit | Observed result |
|---|---:|---|
| `git diff -- docs/api mock` | 0 | Empty diff. |
| `git diff --check` | 0 | No whitespace errors. |
| `npm.cmd --prefix client test` | 0 | 23/23 passed, 0 failed, 0 skipped or cancelled. |
| `npm.cmd --prefix client run build` | 0 | Vite 7.3.8 transformed 92 modules and built [client/dist/](client/dist/) in 4.49 s. |
| `node --test mock/tests/server.test.mjs` | 0 | 3/3 scenarios passed, 0 failed, 0 skipped or cancelled. |
| `node tools/contract-check.mjs --base http://localhost:53649` | 0 | 49/49 examples answered as written, 30/30 endpoints covered, and 0 FAIL lines. Three informational omitted-body notes covered the CV PDF, screening CSV, and schedule CSV responses. |

The build reported `dist/index.html` at 0.40 kB (0.27 kB gzip), `dist/assets/index-nNsrhCVP.css` at 22.79 kB (3.50 kB gzip), and `dist/assets/index-dpd08Qrn.js` at 345.40 kB (102.90 kB gzip). The checker ran against a fresh `node mock/server.mjs` process with `MOCK_SCENARIO=seeded`, `MOCK_MODE=normal`, and `PORT=0`. The process stopped after the check.

The earlier November 29 audit at `de9d9f7` recorded 23/23 client tests, a 92-module build, 3/3 mock scenarios, and 49/49 checker examples with 30/30 endpoints. Those counts belong to that revision.

### Recorded browser and validation evidence

- [Phúc's full walkthrough](checks/pa3/phuc/final-validation.md), [browser trace](checks/pa3/phuc/final-first-run.json) and [checker evidence](checks/pa3/phuc/final-contract-normal.json) are from the earlier run on `4644c36`.
- [Phúc's review of Trọng](checks/pa3/phuc/final-review.md), [Trọng's verification metrics](checks/pa3/trong/trong-verification-summary.json) and [Trọng's review of Trung](checks/pa3/trong/review-trung-c5-c6-c7-c11.md).
- [Lead's earlier integrated Chromium run](AI-LOG.md#pa3-integrated-walkthrough-a3f439f) records the handoffs on `a3f439f`.
- [Trung’s C7 Retry regression run](AI-LOG.md#november-29-2026--c7-coordinated-retry-base-1d5c6ae) tested the Phase 1 changes based on `1d5c6ae`. Each of the three Retry entry points recovered all failed reads without reloading. PR #25 integrated those changes.
- [Phúc's screenshots](screenshots/pa3/phuc/) contain 9 captures for C1–C3. [Trọng's screenshots](screenshots/pa3/trong/) contain 12 captures for C4 and C8–C10.

## 5. Remaining checks and limitations

- The `d2a61d0` rerun covered the automated commands above. Browser, responsive, accessibility, and rendered Nu results are from the linked earlier checks. The full route and viewport matrix, rendered Nu, and the integrated browser flow were not repeated on `d2a61d0`. Trung's screenshots and separate checks folder are missing from the checkout. [Trọng's peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md) contains the recorded browser and Nu results for Trung's screens.
- PR #25 resolved the C7 handoff spacing note. The select-control padding suggestion for C7/C11 remains open. The cited review observed no clipping or overflow. [Trọng's peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md)
- The smoke test of the extracted `24127107-24127311-24127576_95.zip` used the bundled [client build](client/dist/) and the mock from the ZIP. Headless Chromium opened all 20 documented URLs at 360, 768 and 1280 px with no page-level horizontal overflow, and all three C7 Retry buttons recovered the three failed reads without reloading. The extracted files passed 23/23 client tests, 3/3 mock scenarios and 49/49 contract examples across 30/30 endpoints. The ZIP includes Git history and the build and excludes `node_modules/` and `.env`. The full C1–C11 browser walkthrough and rendered Nu checks retain the scope of the earlier evidence above. [Frontend handoff](FRONTEND.md)

## 6. What we would do differently

- Capture the original prompts and supporting materials at each handoff, with the baseline and observed results, so release documentation can cite them directly. [Prompt brief](brief.md)
- Add a review checkpoint for cross-feature navigation and simultaneous read failures before release. The C7 browser check showed why one Retry click needs to recover the schedule, list, and selected detail together. [C7 Retry regression check](AI-LOG.md#november-29-2026--c7-coordinated-retry-base-1d5c6ae)
- Set aside a final verification slot for the rendered route and viewport matrix, Nu, and the extracted ZIP smoke test. Record each run against the revision and package it actually checked.
