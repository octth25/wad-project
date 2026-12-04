# PA4 grading configuration and backend documentation verification

December 4, 2026, Vietnam time. Local branch `Phúc`, integrated base `dbbec8f`. Windows Node `22.23.5`, PostgreSQL `17.12`, and installed Chromium. The rule captures used 12 independent standard-seed PostgreSQL schemas and private temporary upload directories. Test and live startup checks used a separate clean source copy and different local run/test databases. No grading credentials or issued JWTs are stored in these reports.

## Configuration and documentation

| Check | Result |
|---|---|
| Original reproduced failures | `node --test server/test/config.test.mjs` returned 0/2, exit 1 at the test-first checkpoint `4a1a254`. The supplied short key was rejected by the previous 32-byte condition. From a caller directory with its own `.env`, the other test read `2026-10-18` instead of the server `.env` value `2026-10-17`. The process-level `PORT` override already worked. |
| Focused retest | At fix `d176a18`, `node --test server/test/config.test.mjs server/test/auth.test.mjs` returned 6/6, including the original S2 assertions. The fixture uses a blank process override when a developer's `server/.env` exists. A clean checkout test still removes `JWT_SECRET` entirely. |
| S2 direct startup | In a clean source copy without `server/.env` or an exported key, `node server/src/index.mjs` printed `JWT_SECRET is required.` and exited 1 before listening. The all-ref Git filename scan found zero runtime `.env` paths in the checked patterns. The companion search listed configuration and credential-reference paths for review without dumping values. |
| Grader-style startup | From the clean copy, `npm ci --ignore-scripts --offline` installed 93 server and 69 client packages. The copy of `.env.example` only replaced `PORT`, `DATABASE_URL` and `JWT_SECRET`, using an 18-character random key. `npm run seed` exited 0. Starting `node server/src/index.mjs` from the repository root reached public campaign, Executive login and authenticated profile, all HTTP 200. |
| HTTP examples | `node --test checks/pa4/phuc/replay-backend.mjs` returned 12/12 after aligning the S5 sample with the current upload contract. Each replay logs in and performs its prerequisites through HTTP. The actual transactions are in [backend-http.json](backend-http.json). |
| Clean suites and build | Server `npm test` with the valid grader `.env` present was 67/67. Client tests were 28/28. Vite built 92 modules. Chromium replay checked 15 cases against the built client and real Express with zero page errors. [Server log](server-test.txt) · [Chromium results](browser.json) |

`BACKEND.md` now has nine top-level sections. Its rules section covers R1–R8 and S1–S5 with exact server test names, code paths and captured HTTP examples or S2 shell checks. Its data model reflects migration 033. Its upload section reflects available authorized PDF downloads. The S4 replay verified Student A's A01 detail includes the confirmed interview after confirmation. The R8 replay verified publication and the owner notification. The historical December 2 review was retained as a dated checkpoint.

## Original course checker

`node checks/pa4/phuc/verify.mjs contracts` ran the unchanged original checker on each file with a freshly seeded schema and once in aggregate. The command's combined exit was 1. The aggregate itself exited 0. [Checker reports and first mismatches](contracts.json)

| Replay | Result | First mismatch, if any |
|---|---|---|
| Aggregate | 50/50, PASS, 30/30 operations | |
| 01 Auth | 5/5, PASS | |
| 02 Campaigns | 6/6, PASS | |
| 03 Interview setup | 2/2, PASS | |
| 04 Applications | 6/6, PASS | |
| 05 Screening | 5/6, FAIL | `PATCH /api/screening/A04` returns 404 because the isolated file has not created A04. |
| 06 Schedules | 4/10, FAIL | `POST /api/schedule/generate` returns 409 because no application is shortlisted on its fresh seed. |
| 07 Assessments | 1/5, FAIL | `GET /api/interviews/mine` returns HTTP 200 with an empty list before confirmation. |
| 08 Results | 3/10, FAIL | `GET /api/results` returns HTTP 200 with an empty list before assessments. |

The initial rule-capture attempt used a plan example named `../../index.js` for a positive S5 sample and received HTTP 400 from the current `.pdf` basename rule. The final capture records that denial and proves the approved `portfolio/demo-cv.pdf` path normalization, generated storage key and byte-identical download. The scope of this change was grading configuration and backend documentation. Peer contract prerequisites and filename-policy decisions remain with their owners. Full C4–C11 Chromium acceptance, Nu, the constrained Linux image and a newly scored release archive were not run for this update.
