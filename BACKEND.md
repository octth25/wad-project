# ClubFlow PA4 backend handoff

The local Phúc slice serves auth, campaign and demo advance through Express and PostgreSQL. [Observed checks and remaining integration work](checks/pa4/phuc/review.md).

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

Set `DATABASE_URL` in `server/.env` to the run database URL and `JWT_SECRET` to a fresh random secret of at least 32 bytes. Then install, initialize and start the API. The API listens on all interfaces on the configured port. Run `seed` explicitly before first startup. `seed` runs pending migrations, and startup preserves the database state.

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
| `APP_TODAY` | Local calendar day for the initial demo clock, `2026-10-16`. Seed sets 10:00 UTC+07:00 on this day. |
| `DEMO_ADVANCE_ENABLED` | `true` by default for marking. Set `false` to disable the existing advance action. The persisted clock remains the same. |
| `TEST_DATABASE_URL` | Optional URL used only by the HTTP tests. The tests fall back to `DATABASE_URL` and create isolated schemas and upload directories. The DB role must be able to create schemas. |

Environment variables take precedence over `server/.env` when running npm scripts. `npm.cmd --prefix server run migrate` applies ordered SQL without seeding. Run `npm.cmd --prefix server run seed` twice to reuse the same profile. Use `npm.cmd --prefix server run seed -- --first-run` **on a separate empty database** for C1–C3 first publication. The public read returns `404 CAMPAIGN_NOT_PUBLISHED` until that profile publishes a draft. The standard seed is the entry point for the course checker.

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

The standard manifest uses `sab-2026`, dates October 15–30, 2026 and November 5, 2026 for interviews, positions `content`, `communications`, `events`, windows `morning` and `afternoon`, rooms `R201` and `R202`, and interviewers `U-CONTENT` and `U-COMMS`. A01 is Student A Content at `2026-10-15T09:00:00+07:00`, A02 Student A Communications at `2026-10-15T09:20:00+07:00`, and A03 Student B Content at `2026-10-15T09:40:00+07:00`. They start Pending. A01's internal note is `Executive only: review Student A's writing sample.` The first new Student A Events submission is reserved as A04. The first-run manifest starts numbering at A01. Trung's domain seed will materialize the application rows and CV metadata from `server/db/demo-data.mjs`.

## Data model

| PostgreSQL object | Data and constraints |
|---|---|
| `schema_migrations` | Applied migration names, updated in the migration transaction. |
| `seed_profiles` | Profile and completed seed components. Existing data persists across seed reruns of the same profile. |
| `users` | Stable ID, canonical unique email, role enum check, display name and password hash. |
| `campaign_state` | One `sab-2026` row with separate JSONB working and published snapshots, demo time, interview date and confirmation marker. |
| `campaign_positions` | Published, stable `(campaign_id, id)` keys and department IDs. Republish updates retained keys. Application rows can reference the composite key. |

Every campaign-dependent write acquires the campaign row lock before touching domain rows. The publication transaction checks application references, saves the snapshot and catalog, runs the publication hook and clears the draft. All changes roll back together if a check or hook fails. The demo phase advances from Upcoming to opening, Open to the day after close, and Closed to the day after interviews after confirmation. [Transaction and hook signatures](docs/superpowers/plans/2026-12-01-pa4-phuc-interfaces.md).

## Rules and checks

Each focused HTTP test starts from its own migrated schema. The commands below run at the repository root with `TEST_DATABASE_URL` or `DATABASE_URL` set to a dedicated test database. Rule coverage is local to this branch.

| ID | Enforcement and check | Local status |
|---|---|---|
| R1 | `server/src/routes/campaigns.mjs` and `server/src/services/campaign-draft.mjs`. Run `node --test --test-name-pattern='^R1' server/test/campaigns.test.mjs`. Verifies first publication, field and interview date rejection, private/public snapshots, referenced positions, rollback and locking. | PASS with isolated submission/confirmation fixtures |
| R2 | Trung's submission validation, PDF and application window. Replay the new-submission and validation prerequisites in resource 04 after integration. | NOT RUN |
| R3 | Trung's application API/C5. On a standard seed, Student A repeats Content with `{"positionId":"content"}` before and after close and receives `409 APPLICATION_ALREADY_EXISTS`, `existingApplicationId: "A01"`, and empty `fields`. A valid Events submission while open creates A04 with 201. | NOT RUN |
| R4 | Trung's screening API. Verify per-application changes and list, export, filters and note projections after resource 05 integration. | NOT RUN |
| R5 | Trọng's schedule generation. Shortlist controlled applications, configure windows and rooms and check deterministic proposals and Unassigned reasons after resources 03 and 06 integrate. | NOT RUN |
| R6 | Trọng's assignment updates. Probe duplicate applicant, room and interviewer overlaps and half-open adjacency in resource 06. | NOT RUN |
| R7 | Trọng's confirmation and peer writers. The local campaign-side lock probe waits for a fixture confirmation transaction and then returns `409 SCHEDULE_LOCKED`; eligibility, submit/close and cross-resource races require the integrated owners. | PASS for the campaign fixture probe. Full R7 NOT RUN |
| R8 | Trọng's assessments and Trung's final outcomes. Verify confirmed ownership, timing, one assessment and separate idempotent result publication with notifications using resources 07 and 08. | NOT RUN |
| S1 | `server/src/routes/auth.mjs` parameterizes account lookup and validates scalar input. Run `node --test --test-name-pattern='^S1' server/test/auth.test.mjs`. The normal account still works after the probes. Search/filter/sort are Trung's checks. | PASS for login. Domain SQL NOT RUN |
| S2 | `server/src/config.mjs` requires a JWT secret. Run `node --test --test-name-pattern='^S2' server/test/auth.test.mjs`. A child with missing secret exits 1 before listening. Positive startup/restart and a scoped Git history scan are recorded in the review packet. | PASS |
| S3 | `server/src/app.mjs` sends no CORS permission headers. Run `node --test --test-name-pattern='^S3' server/test/auth.test.mjs`. The login control returns 200 without an attacker origin grant. | PASS |
| S4 | `server/src/middleware/auth.mjs` checks signature, allowed algorithm, expiry and current role. Run `node --test --test-name-pattern='^S4' server/test/auth.test.mjs server/test/campaigns.test.mjs`. Ownership, CV, assigned interviewer and note projections need the owner routes. | PASS for auth and campaign roles. Domain projections NOT RUN |
| S5 | Trung's PDF byte/size checks, generated storage filename and cleanup. Probe both 5 MiB boundaries and authorized download after integration. | NOT RUN |

For independent verification of the owned contract files, use `node checks/pa4/phuc/verify.mjs runtime` with `DATABASE_URL` set to the dedicated review database. This launches a fresh Express process per file and calls the original checker with `--only`. The default aggregate checker should be run separately after all owners register their domains.

## Uploads

The shared Express JSON parser is bounded to 8 MiB to accommodate the existing encoded request. The 5 MiB decoded PDF limit, byte validation, storage, ownership and cleanup belong to resource 04. The local handoff reuses the fictional PDF at `mock/data/demo-cv.pdf`. The runtime probe reads the source prefix `%PDF-`. No real CVs or runtime uploads are part of the handoff.

## Sign-in and token storage rationale

Express issues HS256 JWTs for 24 hours using real elapsed time. Passwords are hashed with independent salts and compared using scrypt and `timingSafeEqual`. The server verifies each protected request and compares the token role against the database user. The React client keeps the opaque token in tab-scoped `sessionStorage` and memory to support reload on the same origin. A 401 for the current protected session clears it. An expired login presents a status message and the existing route guard remembers the safe same-app path. Older in-flight requests carry their original session identity. Wrong credentials, 500 responses and network failures preserve the appropriate login or retry flow. JavaScript can access the token, so the app relies on same-origin requests and careful handling of content. Demo sign-out clears the client session. [Chromium evidence](checks/pa4/phuc/browser.json).

## Product owner decisions

The product brief supplies one club, pre-created accounts, application boundaries and the C1–C3 workflow. The PA4 team plan supplies the stack proposal and rubric summary. Phúc's December 1 prompt authorized local stack, interface and profile decisions and fixed R3 and the A01–A04 mapping. Group confirmation of schema, hooks, fixture consumption, clock defaults and replay prerequisites remains pending. No additional product-owner or course ruling is cited. [Decision sources and effects on Trung and Trọng](docs/superpowers/plans/2026-12-01-pa4-phuc-interfaces.md).

## Not done

Trung and Trọng's Express domains and their complete contract checker replay, C4–C11 browser workflow, R2–R8 cross-resource acceptance, CV storage and privacy checks, full rendered Nu validation and extracted submission ZIP rehearsal await integration. The PA4 rubric PDF was unavailable locally. Verification used the team plan's rubric summary and the two local product briefs. Windows Node 22 and PostgreSQL 17 were tested. The constrained Linux/Node 22-slim marking image was unavailable for this run. [Peer review packet](checks/pa4/phuc/review.md).
