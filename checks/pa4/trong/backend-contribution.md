# Trọng (`24127311`) — `BACKEND.md` Contribution

Ready-to-paste English rows and executable fresh-seed HTTP checks for Phúc to merge into `BACKEND.md` (`## Data model` and `## Rules and checks`). Every rule check below starts from a fresh standard PA#4 seed (`npm --prefix server run seed` while Express is stopped, then `npm --prefix server start` on `http://localhost:3001`). Replace `{{token:<alias>}}` using `POST /api/auth/login` with the corresponding demo account.

---

## Data model rows (migrations `030–032`)

| PostgreSQL object | Data and constraints |
|---|---|
| `interview_windows` | Stable club time windows (`id`, `starts_at`, `ends_at`, unique `sort_order`) with `HH:mm` format and `ends_at > starts_at` checks. |
| `interview_rooms`, `interview_room_windows` | Club room catalog (`id`, `name`) and normalized room-to-window foreign-key mapping. |
| `interview_setups`, `interview_setup_rooms`, `interview_setup_interviewers`, `interview_setup_interviewer_positions`, `interview_setup_interviewer_windows` | Campaign interview date, window, slot duration (`15`, `20`, or `30`), selected rooms, and interviewer qualifications/availabilities with foreign keys to `campaign_state`, `users`, `campaign_positions`, `interview_rooms`, and `interview_windows`. Saving updates `campaign_state.interview_date` atomically and marks any draft schedule unsaved. |
| `interview_schedules`, `schedule_assignments` | Draft or confirmed schedule header (`status IN ('Draft','Confirmed')`, `saved`, `confirmed_at`) and per-application draft slot choices or `unassigned_reason` (nullable-together `CHECK` on slot columns). |
| `confirmed_interviews` | Immutable per-application confirmed snapshot (`application_id` PK, `UNIQUE (application_id, interviewer_id)`, date/time/room/interviewer/position/applicant names) written atomically when `campaign_state.schedule_confirmed` flips to `true`. |
| `interview_assessments` | Single immutable assessment per confirmed interview (`application_id` PK, `score BETWEEN 1 AND 5`, trimmed `feedback` 1–2000 chars, `submitted_at`), with composite FK `(application_id, interviewer_id)` referencing `confirmed_interviews(application_id, interviewer_id)`. |

---

## Rules and checks (`R5`, `R6`, `R7`, `R8` assessment side, `S1` owned audit, `S4` interviewer/note scope)

### R5 — Deterministic eligible scheduling and distinct `Unassigned` reasons

Enforced in `server/src/services/interview-setup.mjs`, `server/src/services/scheduling.mjs`, `server/src/routes/interview-setup.mjs`, `server/src/routes/scheduling.mjs`.

- Test `R5 interview setup persists window, duration, qualifications, and rooms and syncs interview date` in `server/test/interview-setup.test.mjs`.
- Test `R5 schedule uses only eligible feasible assignments and reports distinct Unassigned reasons` in `server/test/scheduling.test.mjs`.

**Independent fresh-seed HTTP check:** Start from a fresh standard seed and sign in as `exec`. Shortlist `A01` and `A02`, reject `A03`, generate a valid draft (positive control: only shortlisted `A01` and `A02` appear, deterministically assigned), then narrow the setup window to a single 20-minute slot (`09:00–09:20`) and regenerate to observe `A02` marked `Unassigned` with `"All valid assignments overlap another interview."` while staying `Shortlisted`.

Prerequisite 1 — Shortlist `A01`

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{"id":"A01","positionId":"content","screeningStatus":"Shortlisted","internalNote":"Executive only: review Student A's writing sample.","positionTitle":"Content","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null}}
```

Prerequisite 2 — Shortlist `A02`

```http
PATCH /api/screening/A02 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Shortlisted"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{"id":"A02","positionId":"communications","screeningStatus":"Shortlisted","positionTitle":"Communications","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:20:00+07:00","motivation":"I want to coordinate outreach for SAB.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""}}
```

Prerequisite 3 — Reject `A03`

```http
PATCH /api/screening/A03 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Rejected"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"application":{"id":"A03","positionId":"content","screeningStatus":"Rejected","positionTitle":"Content","student":{"name":"Nguyen Minh Student B","studentId":"DEMO-002","email":"student-b@example.test"},"submittedAt":"2026-10-15T09:40:00+07:00","motivation":"I want to contribute interviews to the SAB newsletter.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""}}
```

Positive control — Generate deterministic first-fit draft for `A01` and `A02` only

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"counts":{"proposed":2,"conflict":0,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R201","startsAt":"09:20","endsAt":"09:40","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 201","reason":null,"conflictWith":[]}]}}
```

Unassigned-reason probe — Narrow setup window to `09:00–09:20` and regenerate

```http
PUT /api/interview-setup HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","duration":20,"interviewers":[{"id":"U-CONTENT","positionIds":["content","events"],"availabilityIds":["morning"]},{"id":"U-COMMS","positionIds":["communications"],"availabilityIds":["morning"]}],"roomIds":["R201","R202"]}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"setup":{"date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","duration":20,"interviewers":[{"id":"U-CONTENT","positionIds":["content","events"],"availabilityIds":["morning"]},{"id":"U-COMMS","positionIds":["communications"],"availabilityIds":["morning"]}],"roomIds":["R201","R202"]},"catalog":{"windows":[{"id":"morning","startsAt":"09:00","endsAt":"11:00"},{"id":"afternoon","startsAt":"13:00","endsAt":"15:00"}],"rooms":[{"id":"R201","name":"Room 201","availabilityIds":["morning","afternoon"]},{"id":"R202","name":"Room 202","availabilityIds":["morning"]}],"interviewers":[{"id":"U-CONTENT","name":"Trần Bảo Ngọc"},{"id":"U-COMMS","name":"Phạm Đức Tùng"}]}}
```

```http
POST /api/schedule/generate HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","duration":20}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","duration":20,"status":"Draft","saved":false,"counts":{"proposed":1,"conflict":0,"unassigned":1,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":null,"roomId":null,"startsAt":null,"endsAt":null,"status":"Unassigned","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":null,"roomName":null,"reason":"All valid assignments overlap another interview.","conflictWith":[]}]}}
```

---

### R6 — Pairwise overlap detection, half-open adjacency, and complete field validation

Enforced in `server/src/services/scheduling.mjs`, `server/src/routes/scheduling.mjs`.

- Test `R6 edits mark both overlapping applications Conflict and half-open adjacency clears conflict` in `server/test/scheduling.test.mjs`.
- Test `R6 empty assignment payload returns all required field errors` in `server/test/scheduling.test.mjs`.

**Independent fresh-seed HTTP check:** Start from a fresh standard seed, sign in as `exec`, run R5 Prerequisites 1–3 (`PATCH /api/screening/A01` & `A02` Shortlisted, `A03` Rejected) and `POST /api/schedule/generate` (`09:00–11:00`, `20` min). Then force an applicant overlap (`A02` at `09:00` in `R202`), restore half-open adjacency (`09:20` in `R202`), and submit `{}` to verify all three required field errors are returned together.

Step 1 — Force applicant overlap on `A02` (`09:00–09:20` overlaps `A01`)

```http
PUT /api/schedule/assignments/A02 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:00"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"counts":{"proposed":0,"conflict":2,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Conflict","conflictWith":["A02"],"applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":"Overlapping applicant."},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:00","endsAt":"09:20","status":"Conflict","conflictWith":["A01"],"applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 202","reason":"Overlapping applicant."}]}}
```

Step 2 — Move `A02` to adjacent slot `09:20–09:40` (clears conflict)

```http
PUT /api/schedule/assignments/A02 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"counts":{"proposed":2,"conflict":0,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20","endsAt":"09:40","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 202","reason":null,"conflictWith":[]}]}}
```

Step 3 — Empty payload `{}` reports all three required assignment fields

```http
PUT /api/schedule/assignments/A01 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{}
```

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":{"code":"VALIDATION_ERROR","message":"Check the submitted fields.","fields":{"startsAt":"Choose a full slot within the draft window.","interviewerId":"Choose an interviewer qualified for this position.","roomId":"Choose a selected room available at this time."}}}
```

---

### R7 — Atomic confirmation gates and post-confirmation write locks

Enforced in `server/src/services/scheduling.mjs`, `server/src/routes/scheduling.mjs`, and shared `withCampaignTransaction` (`campaign_state ... FOR UPDATE`) in `server/src/services/campaign-state.mjs`.

- Test `R7 confirm blocks invalid state and locks mutations across all domains` in `server/test/scheduling.test.mjs`.
- Test `R7 concurrent screening or schedule edit racing confirm never commits an invalid confirmed schedule` in `server/test/scheduling.test.mjs`.

**Independent fresh-seed HTTP check:** Start from a fresh standard seed and sign in as `exec`. Shortlist `A01` and `A02`, reject `A03`, generate draft, assign `A02` to `U-COMMS`/`R202`/`09:20`, and save (`POST /api/schedule/save`). Verify confirm fails while `Open`, then advance `Open → Closed`, confirm successfully, and verify subsequent screening/setup/schedule mutations return `409 SCHEDULE_LOCKED`.

Step 1 — Confirm while `Open` is blocked (`409 CONFIRMATION_BLOCKED`)

```http
POST /api/schedule/confirm HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"applicationIds":[],"code":"CONFIRMATION_BLOCKED","message":"Applications must be closed before confirmation.","fields":{}}}
```

Step 2 — Advance `Open → Closed` (`POST /api/demo/advance`)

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

Step 3 — Confirm valid saved draft while `Closed` (`200 Confirmed`)

```http
POST /api/schedule/confirm HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
```

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Confirmed","saved":true,"counts":{"proposed":2,"conflict":0,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20","endsAt":"09:40","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 202","reason":null,"conflictWith":[]}]}}
```

Step 4 — Post-confirm write lock (`409 SCHEDULE_LOCKED` on screening, setup, campaign, and schedule edits)

```http
PATCH /api/screening/A01 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Rejected"}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"code":"SCHEDULE_LOCKED","message":"The confirmed interview schedule is read-only.","fields":{}}}
```

---

### R8 (assessment side) — Assigned interviewer timing gate and single immutable submission

Enforced in `server/src/services/assessments.mjs`, `server/src/routes/assessments.mjs`, `server/db/migrations/032-assessments.sql`.

- Test `R8 assigned interviewer assesses a confirmed completed interview once and rejects wrong, early, or duplicate submissions` in `server/test/assessments.test.mjs`.

**Independent fresh-seed HTTP check:** Start from a fresh standard seed, sign in as `exec`, `int-content`, and `int-comms`. Complete the R7 confirmation steps above so `A01` (`U-CONTENT`, `R201`, `09:00–09:20`) and `A02` (`U-COMMS`, `R202`, `09:20–09:40`) are confirmed in `Closed` phase (`2026-10-31`). Verify wrong-interviewer (`403`) and early-submission (`409 INTERVIEW_NOT_FINISHED`) guards, advance `Closed → PostInterview`, submit once (`201`), and verify repeat submission returns `409 ASSESSMENT_EXISTS` without mutating the first record.

Step 1 — Wrong interviewer (`int-comms` on `A01`) returns `403 FORBIDDEN`

```http
GET /api/interviews/A01 HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:int-comms}}
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json; charset=utf-8

{"error":{"code":"FORBIDDEN","message":"This interview is assigned to someone else.","fields":{}}}
```

Step 2 — Early submission before interview end (`Closed`, `2026-10-31`) returns `409 INTERVIEW_NOT_FINISHED`

```http
POST /api/interviews/A01/assessment HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"score":5,"feedback":"Strong preparation."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"code":"INTERVIEW_NOT_FINISHED","message":"Wait until the interview has finished.","fields":{}}}
```

Step 3 — Advance `Closed → PostInterview` (`2026-11-06T00:00:00+07:00`)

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

Step 4 — Assigned interviewer submits once (`201 Created`)

```http
POST /api/interviews/A01/assessment HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"score":5,"feedback":"Strong preparation."}
```

```http
HTTP/1.1 201 Created
Content-Type: application/json; charset=utf-8

{"interview":{"id":"A01","applicationId":"A01","positionId":"content","positionTitle":"Content","applicantName":"Nguyen Minh Student A","date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","roomId":"R201","roomName":"Room 201","cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}}}
```

Step 5 — Second submission returns `409 ASSESSMENT_EXISTS` without mutating the first assessment

```http
POST /api/interviews/A01/assessment HTTP/1.1
Host: localhost:3001
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"score":1,"feedback":"Overwrite attempt."}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":{"code":"ASSESSMENT_EXISTS","message":"An assessment has already been submitted.","fields":{}}}
```

---

### S1 (owned routes SQL & input audit) & S4 (Interviewer/Executive scope + `A01` internal note omission)

- **S1 enforcement:** `server/src/repositories/{interview-setup,scheduling,assessments}.mjs`, `server/src/services/{interview-setup,scheduling,assessments}.mjs` — 100% parameterized `$1..$n` SQL; zero string concatenation of request input.
  - Tests: `S1 interview setup rejects malformed and injection payloads without 500 or schema mutation` (`test/interview-setup.test.mjs`), `S1 and S4 schedule endpoints reject injection/malformed inputs and enforce Executive-only access` (`test/scheduling.test.mjs`), `S1 assessment route rejects injection payloads and malformed paths safely` (`test/assessments.test.mjs`).
- **S4 enforcement:** `server/src/routes/{interview-setup,scheduling,assessments}.mjs` (`requireRole("Executive")` / `requireRole("Interviewer")`) and `server/src/repositories/{scheduling,assessments}.mjs` (structurally never select `applications.internal_note`).
  - Tests: `S4 only Executive can read or edit interview setup` (`test/interview-setup.test.mjs`), `S1 and S4 schedule endpoints reject injection/malformed inputs and enforce Executive-only access` (`test/scheduling.test.mjs`), `S4 interviewer endpoints enforce assignment scope and never leak A01 internal note` (`test/assessments.test.mjs`). Verifies recursively that `A01`'s seeded note (`"Executive only: review Student A's writing sample."`) never appears in `/api/schedule`, `/api/schedule/export`, `/api/interviews/mine`, `/api/interviews/:id`, or `POST /api/interviews/:id/assessment` before or after assessment.
