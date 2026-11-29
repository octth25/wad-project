# Self-Assessment Report — PA#3: ClubFlow Full-Flow React Application & Mock API

**Course:** CSC13008 — Web Application Development

**Project:** ClubFlow — SAB Recruitment 2026

**Team members:** 24127107 — Lê Đức Phúc, 24127311 — Nguyễn Hải Trọng, 24127576 — Hoàng Quang Trung

**Assessment baseline:** `pa3` at `de9d9f7`, checked on November 29, 2026. PRs #18–#23 are included. This baseline includes the integrated code at `7d89b08` and subsequent documentation.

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
| **1. Whole main flow (C1–C11)** | 25 | **24** | The headless Chrome walkthrough used one normal `first-run` mock from first publication through independent A01/A02 outcomes. It reached C5 after sign-in, moved from C7 into C8, exercised C9 blockers and read-only states, restricted C10 to assigned interviews and made C11 publication per application. The extracted-ZIP smoke test remains pending. [Walkthrough](checks/pa3/phuc/final-validation.md), [114 browser API responses](checks/pa3/phuc/final-first-run.json). |
| **2. Routing, auth & shared state** | 10 | **10** | BrowserRouter, one AuthContext, shared API requests and role guards. Evidence covers 19 direct route examples (including not-found), reload, Back, sign-in return, wrong-role denial and in-place updates. [C2 checks](checks/pa3/phuc/c2-auth.md), [integrated walkthrough](checks/pa3/phuc/final-validation.md), [C10 isolation checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [shared request helper](client/src/api/http.js). |
| **3. API loading, error & empty states** | 10 | **10** | Feature checks exercised normal, slow, error and empty modes, including in-place Retry, empty messages and zero counts. Recorded checks are grouped by feature. [Campaign browsing](checks/pa3/phuc/c1-campaign.md), [sign-in](checks/pa3/phuc/c2-auth.md), [campaign editor](checks/pa3/phuc/c3-campaign.md), [interview features](checks/pa3/trong/c4-c8-c9-c10-checks.md), [applicant, review and results](checks/pa3/trong/review-trung-c5-c6-c7-c11.md), [Trung's feature verification log](AI-LOG.md). |
| **4. Forms & validation** | 10 | **10** | Required-field and limit checks, accessible field errors, preserved input after failures and pending-submit guards. Tested examples include campaign quotas, the PDF and 300-word boundaries, internal notes, assessment scores and per-application result saves. [Client tests](client/tests/), [C3 checks](checks/pa3/phuc/c3-campaign.md), [C4/C8–C10 checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [C5–C7/C11 review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md). |
| **5. Contract & mock** | 15 | **15** | Contract-first history, an indexed API, resource change logs and a dependency-free mock. The original checker passed **49/49 examples** and covered **30/30 endpoints** on the default seed. The mock test suite passed **3/3** scenarios. [Contract index](docs/api/README.md), [mock server](mock/server.mjs), [course checker](tools/contract-check.mjs), [recorded checker JSON](checks/pa3/phuc/final-contract-normal.json), [mock tests](mock/tests/server.test.mjs). |
| **6. Responsive, semantic & valid HTML** | 5 | **4** | Feature reports cover the 360/768/1280 px layout and tap-target checks and document zero Nu errors and warnings for the rendered screens they checked. The November 29 audit did not rerun the entire route/viewport matrix or Nu. A separate screenshot set for Trung's screens is not committed. [C1](checks/pa3/phuc/c1-campaign.md), [C2](checks/pa3/phuc/c2-auth.md), [C3](checks/pa3/phuc/c3-campaign.md), [interview features](checks/pa3/trong/c4-c8-c9-c10-checks.md), [applicant, review and results](checks/pa3/trong/review-trung-c5-c6-c7-c11.md). |
| **7. Brief & rules file** | 10 | **9** | The rules define the contract-first boundary, React stack and verification. The brief preserves Phúc's messages as sent and documents the tasks and team constraints. Some original supporting instructions and attachments are not reproduced verbatim for every task. [Rules](AGENTS.md), [prompt brief](brief.md). |
| **8. AI usage log** | 10 | **9** | The log retains task-level prompts, accepted changes, fixes and verification. Concrete examples include return-path handling, the sign-out redirect race, demo password synchronization, Nu markup and display of C9's blocking application IDs. Lead's integrated run is recorded in the log. [AI log](AI-LOG.md), [Lead's integrated walkthrough](AI-LOG.md#pa3-integrated-walkthrough-a3f439f), [Phúc's walkthrough](checks/pa3/phuc/final-validation.md). |
| **9. Commit history** | 5 | **4** | The original history shows contract → mock → client for C3 ([contract](https://github.com/octth25/wad-project/commit/2a8aa2e), [mock](https://github.com/octth25/wad-project/commit/380283d), [client](https://github.com/octth25/wad-project/commit/3a6d156)) and C11 ([contract](https://github.com/octth25/wad-project/commit/e08a3e0), [mock](https://github.com/octth25/wad-project/commit/671edc5), [client](https://github.com/octth25/wad-project/commit/c2700aa)). The final evidence commits were regrouped after the review and do not count as separate implementation checkpoints. A pre-request checkpoint was not verified for every task. |
| **Total** | **100** | **95** | **24 + 10 + 10 + 10 + 15 + 4 + 9 + 9 + 4 = 95.** |

## 3. Route and feature coverage

| Steps | Representative routes and behavior | Evidence |
|---|---|---|
| **C1–C3** | `/campaign`, `/login`, the three role homes and `/executive/campaign`. First publication, a saved draft and its in-page preview, then an updated public campaign. | [C1 checks](checks/pa3/phuc/c1-campaign.md), [C2 checks](checks/pa3/phuc/c2-auth.md), [C3 checks](checks/pa3/phuc/c3-campaign.md) |
| **C4** | `/executive/interview-setup`. Qualified Interviewer assignments, availability, rooms, one duration and the confirmed-schedule lock. | [Trọng's checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [Phúc's review](checks/pa3/phuc/final-review.md) |
| **C5–C6** | `/positions/content/apply`, `/applications` and `/applications/A01`. Applicant sign-in return, independent submissions, duplicate recovery, tracking, PDF and ownership limits. | [Peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md), [full walkthrough](checks/pa3/phuc/final-validation.md) |
| **C7** | `/executive/applications` and `/executive/applications/A01`. List and drawer, filters, CSV, independent screening and handoff to scheduling. | [Peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md) |
| **C8–C9** | `/executive/schedule`. Generate, edit, resolve and save, identify blocking applications, confirm and enforce read-only state. | [Trọng's checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [Phúc's review](checks/pa3/phuc/final-review.md) |
| **C10** | `/interviewer/interviews` and `/interviewer/interviews/A01`. Confirmed assigned interviews, assigned-only PDF, assessment timing and duplicate protection. | [Trọng's checks](checks/pa3/trong/c4-c8-c9-c10-checks.md), [Phúc's review](checks/pa3/phuc/final-review.md) |
| **C11** | `/executive/results` and `/notifications`. Show assessed shortlisted applications, publish each saved result independently and link notifications to the corresponding C6 records. | [Peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md), [full walkthrough](checks/pa3/phuc/final-validation.md) |

## 4. Verification and evidence

### Automated reruns on `de9d9f7` (November 29, 2026)

| Command | Observed result |
|---|---|
| `npm.cmd --prefix client test` | 23/23 passed |
| `npm.cmd --prefix client run build` | Vite 7.3.8 built 92 modules into `client/dist/` |
| `node --test mock/tests/server.test.mjs` | 3/3 passed |
| `node tools/contract-check.mjs --base <local mock URL>` | 49/49 examples, 30/30 endpoints, zero failures on a fresh default seed. The runner allocated a local port. The three PDF/CSV body notes were informational. |

### Recorded browser and validation evidence

- [Phúc's full walkthrough](checks/pa3/phuc/final-validation.md), [browser trace](checks/pa3/phuc/final-first-run.json) and [checker evidence](checks/pa3/phuc/final-contract-normal.json) are from the earlier run on `4644c36`.
- [Phúc's review of Trọng](checks/pa3/phuc/final-review.md), [Trọng's verification metrics](checks/pa3/trong/trong-verification-summary.json) and [Trọng's review of Trung](checks/pa3/trong/review-trung-c5-c6-c7-c11.md).
- [Lead's earlier integrated Chromium run](AI-LOG.md#pa3-integrated-walkthrough-a3f439f) records the handoffs on `a3f439f`.
- [Phúc's screenshots](screenshots/pa3/phuc/) contain 9 captures for C1–C3. [Trọng's screenshots](screenshots/pa3/trong/) contain 12 captures for C4 and C8–C10.

## 5. Remaining checks and limitations

- The November 29 audit reran the automated commands above. Browser, responsive, accessibility and rendered Nu claims refer to the existing linked reports and their scopes. Trung's screenshots and separate checks folder are missing from the checkout. [Trọng's peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md) contains the recorded browser and Nu results for Trung's screens.
- The C7 handoff spacing and select-control padding on C7/C11 remain minor polish notes. No clipping or overflow was observed in the cited review. [Trọng's peer review](checks/pa3/trong/review-trung-c5-c6-c7-c11.md)
- ZIP packaging and the extracted-package smoke test remain pending. If the team submits this score, use `24127107-24127311-24127576_95.zip` and include the Git history and a fresh `client/dist/` build. Exclude all `node_modules/`, `.env` and temporary files. [Frontend handoff](FRONTEND.md)
