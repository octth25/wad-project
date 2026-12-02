# PA4 integration follow-up — Phúc

December 2, 2026, Vietnam time. Fetched GitHub `pa4` and fast-forwarded the current local `Phúc` branch from `4b52149` to `b776f81`. The team feedback asks for explicit reseed, independent restart persistence, Express rules and documentation, a clean marking-style run, and a rebuilt review ZIP. The latest integrated route coverage is recorded below.

## Requirements and results

| Phúc requirement | Status | Evidence |
|---|---|---|
| Explicit reseed on an existing database | PASS | The original red commit `f9d6641` had two failed assertions. The retained CLI tests passed after `6b19863`. After creating A04 with a real PDF, changing screening and campaign draft, confirming a schedule and submitting an assessment, `seed` restored Open, cleared the lock and draft, restored A01–A03 and their notes, and assigned A04 to the next Events application. A second reset gave equivalent marking data. Reset to `--first-run` also worked. [Red result](../seed-reset-red.md) |
| Dedicated DB, fixture failure and CV cleanup | PASS | Triggered `P0001` during replacement. The previous database rows and old fixture PDF bytes survived, and a partially written replacement was removed. The successful reset removed registered retired CVs and preserved an unrelated file and table. Fresh salts and storage keys can differ across successful resets. |
| Independent restart without seed | PASS | The CLI regression opened a new Express app without reseeding and read the A04, prior PDF bytes, locked draft and submitted assessment. The runtime check stopped and restarted a separate Express process and read the stored published snapshot, working draft and clock. [Runtime output](runtime.json) |
| Express rules, config, DB, login and account handoff | PASS | Updated `AGENTS.md`, `BACKEND.md`, the shared API README, and the seed interface records. The project uses Node `22.23.5` and PostgreSQL `17.12` on Windows for this run. |
| Platform, R1, owned S1–S4 and integrated HTTP suite | PASS | `npm --prefix server test` returned 39 passes, zero failures, including the original R1/auth tests, R2/R3, screening, R5–R7 and R8 assessments. Auth and campaign contract files passed 5/5 and 6/6 from fresh schemas. |
| React tests, rebuilt bundle and expired-session Chromium | PASS | Client suite 28/28, Vite built 92 modules. Chromium 158 ran 15 checks with zero page errors. Checked secret rotation during reload and navigation, safe return, stale canceled-session response, wrong credentials, real 500 and network retry, C1–C3 and accessible login layout. An initial browser attempt located a removed runtime bundle. The rerun used the current bundled Playwright path. [Chromium output](browser.json) |
| Original checker | FAIL overall | Independent fresh-seed checks and aggregate replay were run with the unchanged tool. [Results](#unchanged-course-checker) |
| Rebuilt distribution and review archive | Prepared for team review | `package-review.py` collects tracked checkout files, bundled `client/dist/` and actual Git history. It excludes environment files, dependencies and runtime uploads. Extraction checks and SHA-256 accompany the archive. The rubric-named final ZIP depends on the team self-assessment and release acceptance. |

## Unchanged course checker

The command was `node checks/pa4/phuc/verify.mjs contracts`. The runner used a fresh schema and Express process for each `tools/contract-check.mjs --only <resource>` run and a different fresh standard schema for the aggregate. Exit `1` was preserved. Dynamic JWT values in the saved notes were redacted.

| Replay | Passed | Result |
|---|---:|---|
| 01 Auth | 5/5 | PASS |
| 02 Campaigns | 6/6 | PASS |
| 03 Interview setup | 2/2 | PASS |
| 04 Applications | 4/6 | FAIL. Application options and CV download return 404. |
| 05 Screening | 5/6 | FAIL. Standalone seed has no A04 for the final PATCH. |
| 06 Schedules | 4/10 | FAIL. A fresh seed has no shortlist, so generation returns 409 and dependent requests fail. |
| 07 Assessments | 1/5 | FAIL. The standalone scenario has no confirmed interviews or advanced clock for the expected reads and submissions. |
| 08 Results | 0/10 | FAIL. Results and notification routes return 404. |
| Aggregate | 38/50 | FAIL. Examples touch 30/30 documented operations. The earlier resource examples prepare downstream state, but the two missing resource 04 operations and the 10 resource 08 examples still return 404. |

See [the summary](contracts.json) and the saved `contract-*.json` reports. Trung owns the absent `/api/application-options`, `/api/applications/:id/cv`, `/api/results`, `/api/results/:id`, `/api/applications/:id/result/publish` and `/api/notifications` operations. Trung and Trọng own the per-file API prerequisites for resources 05–08. The independent resets exposed those dependencies without changing the checker or the marking seed. C4–C11 browser release acceptance, Linux marking limits and the team's scored ZIP remain pending.

## Phúc's integration review for Trung

- In a freshly seeded schema, real HTTP confirmation followed by `GET /api/interviews/A01` returned `200` for `int-content`. The owning Student A's `GET /api/applications/A01` also returned `200` but still set `interview` to `null`. Resource 04 describes the confirmed interview projection. The application reader needs to consume Trọng's confirmed snapshot while maintaining Applicant ownership.
- The S5 plan calls for submitting genuine PDF bytes under the traversal-like display name `../../index.js` and verifying a generated private key. A disposable HTTP probe returned `400 VALIDATION_ERROR` on `cv.name` and left the three seeded applications unchanged. The current filename rule and this rubric example need alignment in Trung's resource. Authorized PDF serving is also pending.
