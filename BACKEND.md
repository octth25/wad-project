# ClubFlow PA4 backend handoff

The integrated PA4 Express service serves auth, campaign, application submission and reads, screening, interview setup, scheduling and assessments. See the [December 2 review results](checks/pa4/phuc/2026-12-02/review.md) for the available routes, observed checker failures and package status.

## Team

| Member | Student ID | Responsibility |
|---|---|---|
| Phúc Lê Đức | 24127107 | Platform, C1–C3, auth and session recovery |
| Hoàng Quang Trung | 24127576 | Applications, CV, screening and results |
| Nguyễn Hải Trọng | 24127311 | Interview setup, scheduling, assessments and release |

## How to run, configuration and database version

Use Node.js 22.12+ and PostgreSQL 17. Create a dedicated empty PostgreSQL run database and a different empty test database. Run from the repository root in PowerShell.

```powershell
Copy-Item server/.env.example server/.env
```

Set `DATABASE_URL` in `server/.env` to the run database URL and `JWT_SECRET` to a fresh random secret of at least 32 bytes. Use a dedicated local demo database and a private `UPLOAD_DIR` exclusive to that database. Stop Express before explicitly seeding. The API listens on all interfaces on the configured port. The commands below use PowerShell. Use `npm` in shells that do not require `npm.cmd`.

```powershell
npm.cmd --prefix server ci --ignore-scripts
npm.cmd --prefix server run seed
npm.cmd --prefix server start
```

| Variable | Meaning and default |
|---|---|
| `PORT` | HTTP listener port, `3001`. |
| `DATABASE_URL` | Required PostgreSQL URL. Use a database dedicated to ClubFlow. |
| `JWT_SECRET` | Required HS256 signing secret. At least 32 bytes after trimming for the length check. Rotating it requires users to sign in again. |
| `UPLOAD_DIR` | Private storage path for the CV integration. Defaults to `server/.local/uploads`. Relative paths are resolved from `server/`. |
| `APP_TODAY` | Local calendar day for an explicit demo reset, `2026-10-16`. Seed sets 10:00 UTC+07:00 on this day. |
| `DEMO_ADVANCE_ENABLED` | `true` by default for marking. Set `false` to disable the existing advance action. The persisted clock remains the same. |
| `TEST_DATABASE_URL` | Optional URL used only by the HTTP tests. Set it to a separate dedicated database. The tests fall back to `DATABASE_URL` and create isolated schemas and upload directories. The DB role must be able to create schemas. |

Environment variables override `server/.env` when running npm scripts. `npm.cmd --prefix server run migrate` applies pending SQL migrations. `npm.cmd --prefix server run seed` applies pending migrations and **resets demo data in the database selected by `DATABASE_URL`**. Its standard profile restores the published campaign, default clock, five accounts and qualifications, pending A01–A03 and the next ID A04. It clears drafts, user-created applications, screening changes, confirmed schedules and assessments, and retires their registered CV files after the database transaction commits. Use the same upload directory across seed and start. The transaction preserves the old state if fixture insertion fails. The migration ledger, unrelated tables and unrelated files survive the reset. Password salts and private CV file keys can change while the marking data remains equivalent.

`npm.cmd --prefix server run seed -- --first-run` explicitly resets to the first-publication profile, with no published campaign or applications and the next ID A01. Its public read returns `404 CAMPAIGN_NOT_PUBLISHED`. Use a separate demo database if you want to keep both profiles side by side. Use the standard profile for the original course checker. If PostgreSQL reports `28P01`, check the database account and password. The error `3D000` means the configured database needs to be created first.

To check **restart persistence**, stop and restart Express with `npm.cmd --prefix server start` and the same database, upload directory and JWT secret. This path preserves the stored data and clock. Run a separate `npm.cmd --prefix server run seed` when you want to return to marking fixtures.

In another terminal run the React build and preview. Open the printed preview URL. Vite serves the UI and proxies relative `/api` URLs. To use an API port other than 3001, set `CLUBFLOW_API_TARGET` in the Vite process, for example `http://127.0.0.1:33041`.

```powershell
npm.cmd --prefix client ci --ignore-scripts
npm.cmd --prefix client run build
npm.cmd --prefix client run preview
```

For a fresh test pass, set `TEST_DATABASE_URL` to the separate test database in your shell and run `npm.cmd --prefix server test`. The tests build their fixtures on demand. The [verification script](checks/pa4/phuc/verify.mjs) can run real-process seed, restart, per-file replay and Chromium checks on the same machine.

## Demo accounts

These are fictional credentials for the local course fixture. PostgreSQL stores salted scrypt hashes.

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| exec | Executive | executive@example.test | wad-hcmus2026 |
| studentA | Applicant | student-a@example.test | wad-hcmus2026 |
| studentB | Applicant | student-b@example.test | wad-hcmus2026 |
| int-content | Interviewer | interviewer-content@example.test | wad-hcmus2026 |
| int-comms | Interviewer | interviewer-comms@example.test | wad-hcmus2026 |

The standard manifest uses `sab-2026`, dates October 15–30, 2026 and November 5, 2026 for interviews, positions `content`, `communications`, `events`, windows `morning` and `afternoon`, rooms `R201` and `R202`, and interviewers `U-CONTENT` and `U-COMMS`. A01 is Student A Content at `2026-10-15T09:00:00+07:00`, A02 Student A Communications at `2026-10-15T09:20:00+07:00`, and A03 Student B Content at `2026-10-15T09:40:00+07:00`. They start Pending. A01's internal note is `Executive only: review Student A's writing sample.` The first new Student A Events submission uses A04. The first-run manifest begins at A01. The seed manifest is `server/db/demo-data.mjs`; the registered domain components write its application rows, qualification data and CV metadata.

## Data model

| PostgreSQL object | Data and constraints |
|---|---|
| `schema_migrations` | Applied migration names, updated in the migration transaction. |
| `seed_profiles` | Selected profile and completed components for the current seeded state. Explicit CLI reset rebuilds this ledger; programmatic fixture calls can add missing components without resetting a test setup. |
| `users` | Stable ID, canonical unique email, role enum check, display name and password hash. |
| `campaign_state` | One `sab-2026` row with separate JSONB working and published snapshots, demo time, interview date and confirmation marker. |
| `campaign_positions` | Published, stable `(campaign_id, id)` keys and department IDs. Republish updates retained keys. Application rows can reference the composite key. |
| `applications`, `application_counters`, `application_cvs` | Unique applicant/campaign/position submissions, per-campaign next number and one private PDF record per application. |
| `interview_windows`, `interview_rooms`, `interview_room_windows` | Ordered club windows and normalized room availability. |
| `interview_setups` and `interview_setup_*` | Campaign interview window, allowed duration, selected rooms, interviewer qualifications and availability. |
| `interview_schedules`, `schedule_assignments` | Saved or confirmed schedule and slot choices with nullable-together assignment columns. |
| `confirmed_interviews`, `interview_assessments` | Immutable confirmed snapshot per application and one score/feedback submission for the assigned Interviewer, enforced by a composite foreign key. |

Every campaign-dependent write acquires the campaign row lock before touching domain rows. The publication transaction checks application references, saves the snapshot and catalog, runs the publication hook and clears the draft. All changes roll back together if a check or hook fails. The demo phase advances from Upcoming to opening, Open to the day after close, and Closed to the day after interviews after confirmation. [Transaction and hook signatures](docs/superpowers/plans/2026-12-01-pa4-phuc-interfaces.md).

## Rules and checks

Each focused HTTP test starts from its own migrated schema. The commands below run at the repository root with `TEST_DATABASE_URL` or `DATABASE_URL` set to a dedicated test database. Rule coverage is local to this branch.

| ID | Enforcement and check | Local status |
|---|---|---|
| R1 | `server/src/routes/campaigns.mjs` and `server/src/services/campaign-draft.mjs`. Run `node --test --test-name-pattern='^R1' server/test/campaigns.test.mjs`. Verifies first publication, field and interview date rejection, private/public snapshots, referenced positions, rollback and locking. | PASS with isolated submission/confirmation fixtures |
| R2 | `server/src/services/application-submission.mjs` and `server/src/routes/applications.mjs`. Run `node --test --test-name-pattern='^R2' server/test/applications.test.mjs`. Covers exactly 5 MiB, 300 words and rejection with no writes. | PASS in HTTP suite |
| R3 | `server/src/routes/applications.mjs`. Run `node --test --test-name-pattern='^R3' server/test/applications.test.mjs`. Student A's Content lookup returns `409 APPLICATION_ALREADY_EXISTS` with A01 before and after closure. An open Events submission creates A04 with 201. C5 error handling is covered by `npm --prefix client test`. | PASS in HTTP/client suites |
| R4 | `server/src/routes/screening.mjs` and `server/src/services/screening-query.mjs`. Run `node --test server/test/screening.test.mjs`. Covers isolation of decisions/notes, filters and safe CSV export. | PASS in HTTP suite. Isolated checker prerequisite for A04 missing |
| R5 | `server/src/services/{interview-setup,scheduling}.mjs`. Run `node --test --test-name-pattern='^R5' server/test/interview-setup.test.mjs server/test/scheduling.test.mjs`. The tests seed, set qualifications and shortlist records independently to verify deterministic proposals and reasons for Unassigned. | PASS in HTTP suite |
| R6 | `server/src/services/scheduling.mjs`. Run `node --test --test-name-pattern='^R6' server/test/scheduling.test.mjs`. The test sets proposals, verifies all three overlap types, and verifies adjacent intervals do not overlap. | PASS in HTTP suite |
| R7 | `server/src/services/scheduling.mjs` and the shared campaign lock. Run `node --test --test-name-pattern='^R7' server/test/scheduling.test.mjs`. Covers phase, pending and unassigned refusal, atomic confirmation, post-confirmation locks and racing screening/schedule edits. | PASS in HTTP suite |
| R8 | `server/src/services/assessments.mjs`. Run `node --test --test-name-pattern='^R8' server/test/assessments.test.mjs`. The test confirms an interview, checks assigned ownership and timing, submits once and rejects a duplicate. | PASS for assessments. Results and notifications unavailable on the integrated baseline |
| S1 | `server/src/routes/auth.mjs` parameterizes account lookup and validates scalar input. Run `node --test --test-name-pattern='^S1' server/test/auth.test.mjs server/test/interview-setup.test.mjs server/test/scheduling.test.mjs server/test/assessments.test.mjs`. `server/test/screening.test.mjs` also covers malformed filters and queries. | PASS for the covered login and domain routes |
| S2 | `server/src/config.mjs` requires a JWT secret. Run `node --test --test-name-pattern='^S2' server/test/auth.test.mjs`. A child with missing secret exits 1 before listening. Positive startup/restart and a scoped Git history scan are recorded in the review packet. | PASS |
| S3 | `server/src/app.mjs` sends no CORS permission headers. Run `node --test --test-name-pattern='^S3' server/test/auth.test.mjs`. The login control returns 200 without an attacker origin grant. | PASS |
| S4 | `server/src/middleware/auth.mjs` checks signature, allowed algorithm, expiry and current role. Run `node --test --test-name-pattern='^S4|^S1 and S4|^C7 application detail' server/test/auth.test.mjs server/test/campaigns.test.mjs server/test/applications.test.mjs server/test/interview-setup.test.mjs server/test/scheduling.test.mjs server/test/assessments.test.mjs`. Covers roles, application ownership, assigned interviewer scope and note exclusion on served routes. | PASS for covered routes. CV download and result projections unavailable |
| S5 | `server/src/routes/applications.mjs` and `application-submission.mjs` use private generated filenames and validate the decoded payload. Run `node --test --test-name-pattern='^R2|^R3 Open Events' server/test/applications.test.mjs`. Covers valid PDF bytes, size and no writes on denials. | PASS for covered upload checks. Authorized download unavailable |

For runtime reset/restart checks, use `node checks/pa4/phuc/verify.mjs runtime` with `DATABASE_URL` set to a dedicated review database. `node checks/pa4/phuc/verify.mjs contracts` calls the original checker on each independently seeded resource and once in aggregate. The replay exits nonzero on a mismatch. The runner can save individual reports when `PA4_EVIDENCE_DIR` is set. Run `node checks/pa4/phuc/verify.mjs browser` with `CHROMIUM_EXECUTABLE` and `PLAYWRIGHT_MODULE` set to revisit the expired-session flow.

## Uploads

The shared Express JSON parser allows up to 8 MiB. The application handler accepts canonical base64 with a `%PDF-` signature and a decoded limit of 5 MiB (5,242,880 bytes); it stores the bytes under a generated key in `UPLOAD_DIR`. The seed reads the fictional source PDF at `mock/data/demo-cv.pdf`. Private stored PDFs and local env files are excluded from the ZIP. The CV download route is still absent from the integrated baseline.

## Sign-in and token storage rationale

Express issues HS256 JWTs for 24 hours using real elapsed time. Passwords are hashed with independent salts and compared using scrypt and `timingSafeEqual`. The server verifies each protected request and compares the token role against the database user. The React client keeps the opaque token in tab-scoped `sessionStorage` and memory to support reload on the same origin. A 401 for the current protected session clears it. An expired login presents a status message and the existing route guard remembers the safe same-app path. Older in-flight requests carry their original session identity. Wrong credentials, 500 responses and network failures preserve the appropriate login or retry flow. JavaScript can access the token, so the app relies on same-origin requests and careful handling of content. Demo sign-out clears the client session. [Chromium evidence](checks/pa4/phuc/browser.json).

## Product owner decisions

The product brief supplies one club, pre-created accounts, application boundaries and the C1–C3 workflow. The PA4 team plan supplies the stack proposal and rubric summary. Phúc's December 1 prompt authorized local stack, interface and profile decisions and fixed R3 and the A01–A04 mapping. Team feedback supplied by Phúc on December 2 requested that explicit CLI seed reset the demo to its marking state and that restart persistence be tested separately. The current registry consumes the schema, publication hooks, fixtures and clock. [Decision sources and effects on Trung and Trọng](docs/superpowers/plans/2026-12-01-pa4-phuc-interfaces.md).

## Not done

The original checker reports `404` for application options, CV download, results and notifications. Independent checker runs for screening, schedules and assessments also expose missing API preparation steps in their per-file examples. The peer review found a missing confirmed interview in Applicant detail and a difference between the S5 filename example and the current validation rule. These are integration tasks for Trung and Trọng. The full C4–C11 Chromium flow, rendered Nu, constrained Linux marking image and final rubric-named submission remain release checks. The locally available sources provide the team plan's rubric summary in place of the standalone PA4 rubric PDF. [December 2 review and checker reports](checks/pa4/phuc/2026-12-02/review.md).
