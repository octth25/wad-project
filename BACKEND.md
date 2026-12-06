# ClubFlow PA4 backend handoff

The PA4 Express service serves auth, campaigns, applications, authorized CV downloads, screening, interview setup, scheduling, assessments, result publication and notifications. [December 4 verification](checks/pa4/phuc/2026-12-04/review.md)

## Team

| Member            | Student ID | Responsibility                                       |
| ----------------- | ---------- | ---------------------------------------------------- |
| Phúc Lê Đức       | 24127107   | Platform, C1–C3, auth and session recovery           |
| Hoàng Quang Trung | 24127576   | Applications, CV, screening and results              |
| Nguyễn Hải Trọng  | 24127311   | Interview setup, scheduling, assessments and release |

## How to run it

Use Node.js 22.12+ and PostgreSQL 17. Create an empty PostgreSQL database for the application and a separate database for tests. From the repository root, run these commands to configure Express.

```sh
cd server
npm ci --ignore-scripts
cp .env.example .env
```

Edit `.env` in `server/`. Set `DATABASE_URL` to the run database URL, `JWT_SECRET` to a fresh random signing secret, and `PORT` if the default port is in use. The grading runtime accepts any supplied nonblank `JWT_SECRET`. Use a dedicated `UPLOAD_DIR` for each database. Express listens on all interfaces on the configured port. Stop Express before explicitly seeding. On Windows PowerShell, use `npm.cmd` if `npm` is blocked by the execution policy. `Copy-Item .env.example .env` also copies the template.

```sh
npm run seed
npm start
```

In a second terminal, enter `server/`, set `TEST_DATABASE_URL` to the dedicated test database, then run:

```sh
npm test
```

| Variable               | Meaning and default                                                                                                                                                                                                      |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PORT`                 | HTTP listener port, `3001`.                                                                                                                                                                                              |
| `DATABASE_URL`         | Required PostgreSQL URL. Use a database dedicated to ClubFlow.                                                                                                                                                           |
| `JWT_SECRET`           | Required nonblank HS256 signing secret. The value supplied by the environment or `.env` is used as-is. Rotating it requires users to sign in again.                                                                      |
| `UPLOAD_DIR`           | Private storage path for the CV integration. Defaults to `server/.local/uploads`. Relative paths are resolved from `server/`.                                                                                            |
| `APP_TODAY`            | Local calendar day for an explicit demo reset, `2026-10-16`. Seed sets 10:00 UTC+07:00 on this day.                                                                                                                      |
| `DEMO_ADVANCE_ENABLED` | `true` by default for marking. Set `false` to disable the existing advance action. The persisted clock remains the same.                                                                                                 |
| `TEST_DATABASE_URL`    | Optional URL used only by the HTTP tests. Set it to a separate dedicated database. The tests fall back to `DATABASE_URL` and create isolated schemas and upload directories. The DB role must be able to create schemas. |

`server/src/config.mjs` reads `server/.env` when started from the repository root or from `server/`. A direct invocation from another working directory reads only that directory’s `.env`. Exported environment values take precedence. From `server/`, `npm run migrate` applies pending migrations. `npm run seed` applies migrations and **resets the demo data selected by `DATABASE_URL`**. The standard profile restores the published campaign, the default clock, five accounts and qualifications, pending A01–A03 and the next ID A04. It clears drafts, user-created applications, screening changes, schedules, assessments and results. The reset retires registered CV files after the database transaction commits. Use the same upload directory across seed and start. The transaction preserves the old data if fixture insertion fails. The migration ledger, unrelated tables and unrelated files survive the reset. Password salts and CV storage keys can differ between runs.

`npm run seed -- --first-run` resets to the first-publication profile. The public read returns `404 CAMPAIGN_NOT_PUBLISHED` and the next submission ID is A01. Use the standard profile for the original course checker. If PostgreSQL reports `28P01`, check the database account and password. The error `3D000` means the configured database needs to be created first.

To check **restart persistence**, stop and restart Express with `npm start` and the same database, upload directory and JWT secret. Start preserves the stored data and clock. Use a separate `npm run seed` when you want to restore the marking fixtures.

In another terminal run the React build and preview. Open the printed preview URL. Vite serves the UI and proxies relative `/api` URLs. To use an API port other than 3001, set `CLUBFLOW_API_TARGET` in the Vite process, for example `http://127.0.0.1:33041`.

```powershell
npm.cmd --prefix client ci --ignore-scripts
npm.cmd --prefix client run build
npm.cmd --prefix client run preview
```

The [verification script](checks/pa4/phuc/verify.mjs) can run real-process seed, restart, per-file replay and Chromium checks on the same machine.

## Demo accounts

These are fictional credentials for the local course fixture. PostgreSQL stores salted scrypt hashes.

| Name in examples | Role        | E-mail                           | Password      |
| ---------------- | ----------- | -------------------------------- | ------------- |
| exec             | Executive   | executive@example.test           | wad-hcmus2026 |
| studentA         | Applicant   | student-a@example.test           | wad-hcmus2026 |
| studentB         | Applicant   | student-b@example.test           | wad-hcmus2026 |
| int-content      | Interviewer | interviewer-content@example.test | wad-hcmus2026 |
| int-comms        | Interviewer | interviewer-comms@example.test   | wad-hcmus2026 |

The standard manifest uses `sab-2026`, dates October 15–30, 2026 and November 5, 2026 for interviews, positions `content`, `communications`, `events`, windows `morning` and `afternoon`, rooms `R201` and `R202`, and interviewers `U-CONTENT` and `U-COMMS`. A01 is Student A Content at `2026-10-15T09:00:00+07:00`, A02 Student A Communications at `2026-10-15T09:20:00+07:00`, and A03 Student B Content at `2026-10-15T09:40:00+07:00`. They start Pending. A01's internal note is `Executive only: review Student A's writing sample.` The first new Student A Events submission uses A04. The first-run manifest begins at A01. The seed manifest is `server/db/demo-data.mjs`; the registered domain components write its application rows, qualification data and CV metadata.

## Data model

| PostgreSQL object                                                             | Data and constraints                                                                                                                                                                                                                                       |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `schema_migrations`                                                           | Applied migration names, updated in the migration transaction.                                                                                                                                                                                             |
| `seed_profiles`                                                               | Selected profile and completed components for the current seeded state. Explicit CLI reset rebuilds this ledger; programmatic fixture calls can add missing components without resetting a test setup.                                                     |
| `users`                                                                       | Stable ID, canonical unique email, role enum check, display name and password hash.                                                                                                                                                                        |
| `campaign_state`                                                              | One `sab-2026` row with separate JSONB working and published snapshots, demo time, interview date and confirmation marker.                                                                                                                                 |
| `campaign_positions`                                                          | Published, stable `(campaign_id, id)` keys and department IDs. Republish updates retained keys. Application rows can reference the composite key.                                                                                                          |
| `applications`, `application_counters`, `application_cvs`                     | Unique applicant/campaign/position submissions, per-campaign next number and one private PDF record per application.                                                                                                                                       |
| `interview_windows`, `interview_rooms`, `interview_room_windows`              | Ordered club windows and normalized room availability.                                                                                                                                                                                                     |
| `interview_setups` and `interview_setup_*`                                    | Campaign interview window, allowed duration, selected rooms, interviewer qualifications and availability.                                                                                                                                                  |
| `interview_schedules`, `schedule_assignments`                                 | Saved or confirmed schedule and slot choices with nullable-together assignment columns.                                                                                                                                                                    |
| `confirmed_interviews`, `interview_assessments`                               | Immutable confirmed snapshot per application and one score/feedback submission for the assigned Interviewer, enforced by a composite foreign key.                                                                                                          |
| `application_results` ([migration 033](server/db/migrations/033-results.sql)) | One row per assessed application. `application_id` is the primary key and references `interview_assessments`. `decision` is `Pass` or `Fail`. A null `published_at` is a draft. Published rows supply owner notifications with stable IDs such as `N-A01`. |

Every campaign-dependent write acquires the campaign row lock before touching domain rows. The publication transaction checks application references, saves the snapshot and catalog, runs the publication hook and clears the draft. All changes roll back together if a check or hook fails. The demo phase advances from Upcoming to opening, Open to the day after close, and Closed to the day after interviews after confirmation. [Transaction and hook signatures](docs/superpowers/plans/2026-12-01-pa4-phuc-interfaces.md).

## Rules and checks

Each rule replay starts from its own standard seed on PostgreSQL. Stop the demo server, run `npm run seed` in `server/`, and start Express before replaying a rule by hand. Sign in using the alias in the Demo accounts table and replace `{{token:<alias>}}` with the returned bearer token. The HTTP blocks are captured exchanges from local Express. The host shows the default port. The ellipsis represents a redacted JWT or an abbreviated response value. Each setup sequence starts from the standard seed for that rule. Run its requests in order, including any expected failure.

Run the 12 HTTP replays from the repository root. The runner seeds independent temporary schemas and uses a private temporary upload directory. The environment paths below are examples.

```sh
export TEST_DATABASE_URL='postgresql://USER:PASSWORD@localhost:5432/clubflow_test'
export PA4_EVIDENCE_DIR='checks/pa4/phuc/local-replay'
node --test checks/pa4/phuc/replay-backend.mjs
```

Use `node --test --test-name-pattern='^R7 ' checks/pa4/phuc/replay-backend.mjs` to rerun a single rule, substituting the rule ID. [Full HTTP capture](checks/pa4/phuc/2026-12-05-review/backend-http.json)

### R1 — Campaign draft and publication

Enforced in `server/src/routes/campaigns.mjs`, `server/src/services/campaign-draft.mjs`.

- Test `R1 invalid required fields, dates and quotas preserve a draft and public snapshot` in `server/test/campaigns.test.mjs`.

As `exec`, fetch `/api/campaign/public`. Copy the published fields to `PUT /api/campaign/draft`, set a new title, and set `closesOn` to the interview date (`2026-11-05`). Publish the saved draft. The Executive still sees the saved draft and the public response stays identical. Saving the same draft with `closesOn: 2026-10-30` allows publication.

Setup requests

```http
GET /api/campaign/public HTTP/1.1
Host: localhost:3001
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"campaign":{…}}
```

```http
PUT /api/campaign/draft HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"id":"sab-2026","club":{"id":"sab","name":"Student Activities Board — SAB"},"title":"Private review draft","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-11-05","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"draft":{…}}
```

Request

```http
POST /api/campaign/publish HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"code":"VALIDATION_ERROR","message":"Check the submitted fields.","fields":{"closesOn":"Close applications before the interview date."}}}
```

Verify the retained draft and public snapshot, then correct and publish the draft.

```http
GET /api/campaign HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"published":{…},"draft":{…},"phase":"Open","now":"2026-10-16T10:00:00+07:00","canAdvance":true,"club":{…},"interviewDate":"2026-11-05","locked":false}
```

```http
GET /api/campaign/public HTTP/1.1
Host: localhost:3001
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"campaign":{…}}
```

```http
PUT /api/campaign/draft HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"id":"sab-2026","club":{"id":"sab","name":"Student Activities Board — SAB"},"title":"Private review draft","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-10-30","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"draft":{…}}
```

```http
POST /api/campaign/publish HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"campaign":{…}}
```

### R2 — Invalid submission leaves the database and upload directory intact

Enforced in `server/src/routes/applications.mjs`, `server/src/services/application-submission.mjs`.

- Test `R2 invalid PDF header is refused without writes` in `server/test/applications.test.mjs`.
- Test `R2 exactly 5242880 PDF bytes and 300 words creates A04 with one CV` in `server/test/applications.test.mjs`.
- Test `R2 5242881 decoded PDF bytes is refused without writes` in `server/test/applications.test.mjs`.

Sign in as `studentA` while the standard campaign is Open. Submit Events with base64 for `Not a PDF`. The replay checks the rows, next application number and files before and after the refusal. Replacing the base64 with the fictional PDF creates A04. The named boundary tests also cover the exact byte cap.

Request

```http
POST /api/applications HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:studentA}}
Content-Length: 294

{"positionId":"events","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","base64":"Tm90IGEgUERG"}}
```

Response

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"code":"VALIDATION_ERROR","message":"Check the submitted fields.","fields":{"cv.base64":"Upload valid base64 PDF data up to 5 MiB."}}}
```

### R3 — Duplicate lookup returns the caller's existing application

Enforced in `server/src/routes/applications.mjs`.

- Test `R3 duplicate Content is 409 with A01 and no writes in Open and Closed` in `server/test/applications.test.mjs`.
- Test `R3 Open Events creates A04 and exactly one stored CV` in `server/test/applications.test.mjs`.

As `studentA`, send the Content request while Open. Then as `exec`, advance once with `POST /api/demo/advance` to Closed. Repeat the Content request as `studentA`. Both responses match the capture below and leave applications, CVs and the counter unchanged.

Request

```http
POST /api/applications HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:studentA}}
Content-Length: 24

{"positionId":"content"}
```

Response

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"existingApplicationId":"A01","code":"APPLICATION_ALREADY_EXISTS","message":"An application already exists for this position.","fields":{}}}
```

### R4 — Screening changes only the selected application

Enforced in `server/src/routes/screening.mjs`, `server/src/services/screening-query.mjs`.

- Test `R4 updating A01 leaves A02 and its note unchanged` in `server/test/screening.test.mjs`.

As `exec`, read A02 using `GET /api/applications/A02`. Apply the captured request to A01. A second read of A02 is identical, including its original note and screening status.

Request

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}
Content-Length: 61

{"decision":"Shortlisted","internalNote":"Review portfolio."}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{"id":"A01","positionId":"content","positionTitle":"Content","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"screeningStatus":"Shortlisted","cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":"Review portfolio."}}
```

### R5 — Generate a qualified and available interview proposal

Enforced in `server/src/services/interview-setup.mjs`, `server/src/services/scheduling.mjs`, `server/src/routes/scheduling.mjs`.

- Test `R5 schedule uses only eligible feasible assignments and reports distinct Unassigned reasons` in `server/test/scheduling.test.mjs`.

Use the standard seeded qualifications and availability. As `exec`, shortlist A01 using `PATCH /api/screening/A01` with `{"decision":"Shortlisted"}`. Generate the schedule. A01 gets the first feasible 20-minute slot. Pending A02 and A03 are outside the proposal list.

Setup requests

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

Request

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}
Content-Length: 71

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"rows":[{"applicationId":"A01","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerId":"U-CONTENT","interviewerName":"Trần Bảo Ngọc","roomId":"R201","roomName":"Room 201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","reason":null,"conflictWith":[]}],"counts":{"proposed":1,"conflict":0,"unassigned":0,"total":1}}}
```

### R6 — Mark both overlapping applications and clear adjacent slots

Enforced in `server/src/services/scheduling.mjs`, `server/src/routes/scheduling.mjs`.

- Test `R6 edits mark both overlapping applications Conflict and half-open adjacency clears conflict` in `server/test/scheduling.test.mjs`.
- Test `R6 empty assignment payload returns all required field errors` in `server/test/scheduling.test.mjs`.

As `exec`, shortlist A01 and A02 using the screening PATCH for each and generate for `2026-11-05`, `09:00–11:00`, with `duration: 20`. Assign A02 to the time shown below. The response identifies both applications because Student A owns both. The same PUT with `startsAt: 09:20` clears the conflict.

Setup requests

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
PATCH /api/screening/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

Request

```http
PUT /api/schedule/assignments/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}
Content-Length: 62

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:00"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"rows":[{"applicationId":"A01","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerId":"U-CONTENT","interviewerName":"Trần Bảo Ngọc","roomId":"R201","roomName":"Room 201","startsAt":"09:00","endsAt":"09:20","status":"Conflict","reason":"Overlapping applicant.","conflictWith":["A02"]},{"applicationId":"A02","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerId":"U-COMMS","interviewerName":"Phạm Đức Tùng","roomId":"R202","roomName":"Room 202","startsAt":"09:00","endsAt":"09:20","status":"Conflict","reason":"Overlapping applicant.","conflictWith":["A01"]}],"counts":{"proposed":0,"conflict":2,"unassigned":0,"total":2}}}
```

Move A02 to the adjacent slot to clear the conflict.

```http
PUT /api/schedule/assignments/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

### R7 — Block invalid confirmation and lock confirmed records

Enforced in `server/src/services/scheduling.mjs`, `server/src/services/campaign-state.mjs`, `server/src/routes/scheduling.mjs`.

- Test `R7 confirm blocks invalid state and locks mutations across all domains` in `server/test/scheduling.test.mjs`.
- Test `R7 concurrent screening or schedule edit racing confirm never commits an invalid confirmed schedule` in `server/test/scheduling.test.mjs`.

As `exec`, shortlist A01 and reject A02 via their screening PATCH requests. Leave A03 Pending. Generate for `2026-11-05`, `09:00–11:00`, with `duration: 20`. Save using `POST /api/schedule/save` and advance once to Closed using `POST /api/demo/advance`. Confirmation reports A03. Reject A03, regenerate, save and confirm. An attempted screening change now returns `409 SCHEDULE_LOCKED`.

Setup requests

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
PATCH /api/screening/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/schedule/save HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/demo/advance HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"phase":"Closed","now":"2026-10-31T00:00:00+07:00","canAdvance":false}
```

Request

```http
POST /api/schedule/confirm HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"applicationIds":["A03"],"code":"CONFIRMATION_BLOCKED","message":"Review every application before confirmation.","fields":{}}}
```

Resolve the blocker and confirm before testing the lock.

```http
PATCH /api/screening/A03 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/schedule/save HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/schedule/confirm HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

Request

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}
Content-Length: 23

{"decision":"Rejected"}
```

Response

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"code":"SCHEDULE_LOCKED","message":"The confirmed interview schedule is read-only.","fields":{}}}
```

### R8 — Submit one assessment and publish one application result

Enforced in `server/src/services/assessments.mjs`, `server/src/routes/results.mjs`, `server/src/services/results.mjs`, `server/src/repositories/results.mjs`.

- Test `R8 assigned interviewer assesses a confirmed completed interview once and rejects wrong, early, or duplicate submissions` in `server/test/assessments.test.mjs`.
- Test `R8 C11 independent drafts and publication preserve A02 and isolate Student B` in `server/test/results.test.mjs`.
- Test `R8 C11 simultaneous first publication and serial retries keep one stable N-A01 notification` in `server/test/results.test.mjs`.

As `exec`, shortlist A01/A02, reject A03 and generate the standard 20-minute schedule. Move A02 to R202 with `U-COMMS` at `09:20`, save, advance to Closed and confirm. `int-content` is assigned A01. As `exec`, advance to PostInterview. Submit the assessment below as `int-content`, then record `{"decision":"Pass"}` using `PUT /api/results/A01` as `exec`. At this point Student A has no notification. Publish A01 using the second request. A repeat returns the same result. `GET /api/notifications` returns one `N-A01` to Student A and an empty list to Student B.

Setup requests

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
PATCH /api/screening/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
PATCH /api/screening/A03 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
PUT /api/schedule/assignments/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/schedule/save HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/demo/advance HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"phase":"Closed","now":"2026-10-31T00:00:00+07:00","canAdvance":false}
```

```http
POST /api/schedule/confirm HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/interviews/A01/assessment HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:int-content}}

{"score":5,"feedback":"Strong preparation."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"code":"INTERVIEW_NOT_FINISHED","message":"Wait until the interview has finished.","fields":{}}}
```

```http
POST /api/demo/advance HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"phase":"PostInterview","now":"2026-11-06T00:00:00+07:00","canAdvance":false}
```

Request

```http
POST /api/interviews/A01/assessment HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:int-content}}
Content-Length: 44

{"score":5,"feedback":"Strong preparation."}
```

Response

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"interview":{"id":"A01","applicationId":"A01","positionId":"content","positionTitle":"Content","applicantName":"Nguyen Minh Student A","date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","roomId":"R201","roomName":"Room 201","cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}}}
```

Check the duplicate assessment, record the draft decision, and verify that the Applicant has no notification.

```http
POST /api/interviews/A01/assessment HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:int-content}}

{"score":5,"feedback":"Strong preparation."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"code":"ASSESSMENT_EXISTS","message":"An assessment has already been submitted.","fields":{}}}
```

```http
PUT /api/results/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Pass"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"result":{…}}
```

```http
GET /api/notifications HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"notifications":[]}
```

Request

```http
POST /api/applications/A01/result/publish HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"result":{"applicationId":"A01","positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"},"decision":"Pass","publishedAt":"2026-11-06T00:00:00+07:00"}}
```

### S1 — Parameterized login and query inputs

Enforced in `server/src/routes/auth.mjs`, `server/src/services/screening-query.mjs`, `server/src/repositories/assessments.mjs`.

- Test `S1 login injection cannot sign in or alter accounts` in `server/test/auth.test.mjs`.
- Test `C7 screening list reads defaults, filters, pagination, campaign stats and invalid queries` in `server/test/screening.test.mjs`.

On the fresh standard seed, try the quote-bearing email below. The user ID list stays identical. A subsequent valid Executive sign-in and `GET /api/auth/me` both succeed.

Request

```http
POST /api/auth/login HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Content-Length: 59

{"email":"probe'o@example.test","password":"wad-hcmus2026"}
```

Response

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json; charset=utf-8

{"error":{"code":"INVALID_CREDENTIALS","message":"Check the email and password.","fields":{}}}
```

### S2 — Reject an unconfigured signing secret

Enforced in `server/src/config.mjs` and `server/src/index.mjs`.

Test `S2 missing JWT secret prevents startup` in `server/test/auth.test.mjs`. The additional checks in `server/test/config.test.mjs` verify that a short supplied key works and that the repository root loads `server/.env` and an isolated working directory requires its own configuration.

Scan Git history from the repository root. The output lists paths, and the search avoids printing credential values.

```sh
git log --all --full-history --format= --name-only -- .env .env.local .env.production ':(glob)**/.env' ':(glob)**/.env.local' ':(glob)**/.env.production'
git log --all --no-textconv --format= --name-only -G '(JWT_SECRET|DATABASE_URL|BEGIN [A-Z ]*PRIVATE KEY)'
```

In a clean checkout before creating `server/.env`, run the actual startup entry point with `JWT_SECRET` unset. This check fails during configuration, before connecting to PostgreSQL.

```sh
cd server
env -u JWT_SECRET node src/index.mjs
```

PowerShell equivalent in `server/`.

```powershell
Remove-Item Env:JWT_SECRET -ErrorAction SilentlyContinue
node src/index.mjs
```

Captured stderr and outcome.

```text
JWT_SECRET is required.
```

Exit code was `1`, with no listening message. With the grader's three overrides in `server/.env` and an 18-character signing secret, starting `node server/src/index.mjs` from the repo root served the public campaign, login and authenticated profile with `200`.

### S3 — The attacker origin receives no CORS grant

Enforced in `server/src/app.mjs`, `server/src/routes/auth.mjs`.

- Test `S3 attacker origin receives no CORS permission on a known route` in `server/test/auth.test.mjs`.

Submit the valid Executive login with the Origin shown below. The response is `200` and has neither CORS permission header. The captured `OPTIONS /api/auth/me` preflight also omits `Access-Control-Allow-Origin`.

Request

```http
POST /api/auth/login HTTP/1.1
Host: localhost:3001
Origin: https://outside.example.test
Content-Type: application/json
Content-Length: 61

{"email":"executive@example.test","password":"wad-hcmus2026"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"token":"…","user":{"id":"U-EXEC","name":"Nguyễn Minh Anh","email":"executive@example.test","role":"Executive"}}
```

### S4 — Enforce ownership, assignments and note visibility

Enforced in `server/src/middleware/auth.mjs`, `server/src/routes/applications.mjs`, `server/src/services/application-records.mjs`, `server/src/services/assessments.mjs`.

- Test `S4 protected auth rejects invalid JWTs and profiles expose only user fields` in `server/test/auth.test.mjs`.
- Test `S4 CV downloads enforce ownership and confirmed interviewer assignment with exact fictional PDF bytes` in `server/test/uploads.test.mjs`.
- Test `S4 interviewer endpoints enforce assignment scope and never leak A01 internal note` in `server/test/assessments.test.mjs`.

On this fresh seed, as `exec`, shortlist A01/A02, reject A03, generate the standard 20-minute schedule, assign A02 to `U-COMMS` in R202 at `09:20`, save, advance to Closed and confirm. Student A sees the A01 confirmed interview and the assigned Content Interviewer can read and download A01. Neither projection exposes the private screening note. Student B's attempt to download A01 returns the following response.

Setup requests

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
PATCH /api/screening/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
PATCH /api/screening/A03 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"decision":"Rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
PUT /api/schedule/assignments/A02 HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:exec}}

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/schedule/save HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
POST /api/demo/advance HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"phase":"Closed","now":"2026-10-31T00:00:00+07:00","canAdvance":false}
```

```http
POST /api/schedule/confirm HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{…}}
```

```http
GET /api/applications/A01 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{…}}
```

Request

```http
GET /api/applications/A01/cv HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:studentB}}
```

Response

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{"error":{"code":"FORBIDDEN","message":"You do not have permission to download this CV.","fields":{}}}
```

Verify the assigned Interviewer access. The final response contains the fictional PDF bytes.

```http
GET /api/interviews/A01 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"interview":{…}}
```

```http
GET /api/applications/A01/cv HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:int-content}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="demo-cv.pdf"
```

### S5 — Validate PDF bytes and keep storage keys private

Enforced in `server/src/routes/applications.mjs`, `server/src/services/application-submission.mjs`, `server/src/services/cv-storage.mjs`.

- Test `S5 public CV basenames remain independent of generated private storage` in `server/test/applications.test.mjs`.
- Test `S4 CV downloads enforce ownership and confirmed interviewer assignment with exact fictional PDF bytes` in `server/test/uploads.test.mjs`.

As `studentA`, submit the two POST requests in order on a fresh Open campaign. Invalid PDF bytes return `400` on `cv.base64` and leave the rows, application counter, and files unchanged. The valid fictional PDF with the label `portfolio/resume.txt` creates `A04`. The API exposes the normalized basename `resume.txt.pdf`, and the server stores the bytes under a separate generated UUID filename. The authorized download returns the original 600 bytes.

```http
POST /api/applications HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:studentA}}

{"positionId":"events","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"cv":{"name":"portfolio/resume.txt","mediaType":"application/pdf","base64":"Tm90IGEgUERG"}}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"code":"VALIDATION_ERROR","message":"Check the submitted fields.","fields":{"cv.base64":"Upload valid base64 PDF data up to 5 MiB."}}}
```

```http
POST /api/applications HTTP/1.1
Host: localhost:3001
Content-Type: application/json
Authorization: Bearer {{token:studentA}}

{"positionId":"events","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"cv":{"name":"portfolio/resume.txt","mediaType":"application/pdf","base64":"JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCAzMDAgMTAwXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA1IDAgUiA+PiA+PiAvQ29udGVudHMgNCAwIFIgPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA1NiA+PgpzdHJlYW0KQlQgL0YxIDEyIFRmIDI0IDYwIFRkIChDbHViRmxvdyBmaWN0aW9uYWwgZGVtbyBDVikgVGogRVQKZW5kc3RyZWFtCmVuZG9iago1IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSA+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjQxIDAwMDAwIG4gCjAwMDAwMDAzNDcgMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA2IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgo0MTcKJSVFT0YK"}}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"application":{"id":"A04","positionId":"events","positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-16T10:00:00+07:00","motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"screeningStatus":"Pending","cv":{"name":"resume.txt.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null},"existing":false}
```

```http
GET /api/applications/A04/cv HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:studentA}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
Content-Disposition: attachment; filename="resume.txt.pdf"
```

## Uploads

The shared Express JSON parser allows up to 8 MiB. The application handler accepts canonical base64 with a `%PDF-` signature and a decoded limit of 5 MiB (5,242,880 bytes). The request's `cv.mediaType` is optional display metadata, and accepted files are stored and served as `application/pdf`. The server strips directory components from `cv.name` and adds a `.pdf` suffix to the public basename when needed. The server stores the validated bytes under a generated private key in `UPLOAD_DIR`. The seed reads the fictional source PDF from `mock/data/demo-cv.pdf`.

`GET /api/applications/:id/cv` streams the original `application/pdf` bytes with an attachment filename. Executives, the owning Applicant and the assigned Interviewer after confirmation can download. Other actors receive a role or ownership error. The response omits the private storage path and key. Keep stored PDFs and local env files outside the review ZIP.

## Sign-in and token storage rationale

Express issues HS256 JWTs for 24 hours using real elapsed time. Passwords are hashed with independent salts and compared using scrypt and `timingSafeEqual`. The server verifies each protected request and compares the token role against the database user. The React client keeps the opaque token in tab-scoped `sessionStorage` and memory to support reload on the same origin. A 401 for the current protected session clears it. An expired login presents a status message and the existing route guard remembers the safe same-app path. Older in-flight requests carry their original session identity. Wrong credentials, 500 responses and network failures preserve the appropriate login or retry flow. Demo sign-out clears the client session. [Chromium evidence](checks/pa4/phuc/2026-12-04/browser.json)

## Product owner decisions

The product brief supplies one club, pre-created accounts, application boundaries and the C1–C3 workflow. The PA4 team plan supplies the stack proposal and rubric summary. Phúc's December 1 prompt authorized local stack, interface and profile decisions and fixed R3 and the A01–A04 mapping. Team feedback supplied by Phúc on December 2 requested that explicit CLI seed reset the demo to its marking state and that restart persistence be tested separately. The current registry consumes the schema, publication hooks, fixtures and clock. [Decision sources and effects on Trung and Trọng](docs/superpowers/plans/2026-12-01-pa4-phuc-interfaces.md).

## Not done

All 8/8 standalone fresh-seed replays (`node tools/contract-check.mjs --base http://localhost:3001 --only <resource.md>`) now run directly from a fresh standard seed with zero external preparation scripts and exit 0, totaling 73/73 passed (`01` 5/5, `02` 6/6, `03` 2/2, `04` 6/6, `05` 7/7, `06` 13/13, `07` 13/13, `08` 21/21). A single-seed aggregate run without `--only` exits 1 with 53/73 passed (covering 30/30 endpoints) because standalone HTTP setup blocks in `05-screening.md`, `07-assessments.md`, and `08-results.md` hit expected `409` duplicate/locked guards after earlier files (historically, aggregate passed 50/50 at `06a5c97` before standalone setup blocks were embedded). See the [standalone contract replay](checks/pa4/trung-standalone-contract-replay.md) and [PA4 review closeout](checks/pa4/trung-review-closeout.md#original-checker-replay) for full replay details; the [December 4 checker report](checks/pa4/phuc/2026-12-04/contracts.json) preserves the earlier standalone failures from starting those resources before their prerequisites.

The integrated review completed C1–C11 and restart-without-seed persistence in Chromium. Rendered Nu, the constrained Linux marking environment, and verification of the final rubric-named archive remain release checks. See the [integrated browser walkthrough](checks/pa4/release/browser-walkthrough.md) and [PA4 review closeout](checks/pa4/trung-review-closeout.md#chromium).
