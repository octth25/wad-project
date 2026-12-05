# Interview schedules and demo clock

Schedule contains `status` (NotGenerated, Draft or Confirmed), `date,startsAt,endsAt,duration,saved,rows,counts`. Each row represents one currently Shortlisted application with `applicationId,applicantName,positionId,positionTitle,interviewerId,interviewerName,roomId,roomName,startsAt,endsAt,status,reason,conflictWith`. Unassigned slot and resource fields are null, `reason` describes the blocker, and `conflictWith` lists affected application IDs. Counts are `proposed,conflict,unassigned,total`. Valid rows remain Proposed after confirmation with the separate schedule-level Confirmed status. One overlapping interval with a shared applicant, interviewer or room marks both rows Conflict. All endpoints below require the `Executive` role (`401 UNAUTHENTICATED`, `403 FORBIDDEN` for non-Executives). Schedule JSON (`GET /api/schedule`) and CSV (`GET /api/schedule/export`) responses never expose `internalNote` (including `A01`'s seeded Executive note).

## PA4 example setup

Start from a fresh standard PA4 seed (`Open` phase at `2026-10-16T10:00:00+07:00`, `A01` and `A02` owned by Student A, `A03` owned by Student B, all `Pending`, with `A01` carrying `"Executive only: review Student A's writing sample."`). The executable screening requests below prepare the shortlist (`A01`, `A02`) and reject `A03` (required so `A03` does not remain `Pending` and block confirmation) so `06-schedules.md` replays cleanly on its own with `node tools/contract-check.mjs --base http://localhost:3001 --repo . --only 06-schedules.md`.

### Setup: PATCH /api/screening/A01

Shortlist `A01` while preserving its seeded internal note.

Request

```http
PATCH /api/screening/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Shortlisted"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","positionId":"content","screeningStatus":"Shortlisted","internalNote":"Executive only: review Student A's writing sample.","positionTitle":"Content","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null}}
```

### Setup: PATCH /api/screening/A02

Shortlist `A02`.

Request

```http
PATCH /api/screening/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Shortlisted"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A02","positionId":"communications","screeningStatus":"Shortlisted","positionTitle":"Communications","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:20:00+07:00","motivation":"I want to coordinate outreach for SAB.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""}}
```

### Setup: PATCH /api/screening/A03

Reject Student B's seeded `A03` application so no `Pending` application blocks schedule confirmation.

Request

```http
PATCH /api/screening/A03
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Rejected"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A03","positionId":"content","screeningStatus":"Rejected","positionTitle":"Content","student":{"name":"Nguyen Minh Student B","studentId":"DEMO-002","email":"student-b@example.test"},"submittedAt":"2026-10-15T09:40:00+07:00","motivation":"I want to contribute interviews to the SAB newsletter.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""}}
```

## GET /api/schedule

Return `{schedule}` and derive current assignments, conflicts and counts from the campaign.

Request

```http
GET /api/schedule
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"saved":false,"status":"NotGenerated","rows":[],"counts":{"proposed":0,"conflict":0,"unassigned":0,"total":0}}}
```

## POST /api/schedule/generate

Generate a new unsaved draft, with first-fit slots in chronological order, sorted application IDs, sorted qualified interviewer IDs and sorted room IDs. Body requires date matching setup.date, a time window within the configured window, and duration matching setup.duration. Invalid settings return 400, no shortlist returns 409 NO_SHORTLIST, and confirmed returns 409 SCHEDULE_LOCKED.

Request

```http
POST /api/schedule/generate
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"counts":{"proposed":2,"conflict":0,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R201","startsAt":"09:20","endsAt":"09:40","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 201","reason":null,"conflictWith":[]}]}}
```

## PUT /api/schedule/assignments/A02

Edit or assign using known interviewerId and roomId and a valid HH:mm startsAt within the draft window. Send `{assignment:null}` to clear a slot. End time is derived from the common duration. Invalid qualification, availability or invalid fields return 400. Valid but overlapping time is stored as Conflict within the draft, with a reason naming shared resources. Missing shortlisted ID returns 404 NOT_SHORTLISTED. No draft returns 409 NO_DRAFT; confirmed returns 409 SCHEDULE_LOCKED.

Request

```http
PUT /api/schedule/assignments/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:00"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"counts":{"proposed":0,"conflict":2,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Conflict","conflictWith":["A02"],"applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":"Overlapping applicant."},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:00","endsAt":"09:20","status":"Conflict","conflictWith":["A01"],"applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 202","reason":"Overlapping applicant."}]}}
```

## PUT /api/schedule/assignments/A02

Clear an assignment. The table retains the application, marks it Unassigned and identifies why.

Request

```http
PUT /api/schedule/assignments/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"assignment":null}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"counts":{"proposed":1,"conflict":0,"unassigned":1,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":null,"roomId":null,"startsAt":null,"endsAt":null,"status":"Unassigned","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":null,"roomName":null,"reason":"No slot has been selected.","conflictWith":[]}]}}
```

## PUT /api/schedule/assignments/A02

Assign a valid slot while retaining the same application ID.

Request

```http
PUT /api/schedule/assignments/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":false,"counts":{"proposed":2,"conflict":0,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20","endsAt":"09:40","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 202","reason":null,"conflictWith":[]}]}}
```

## POST /api/schedule/save

Save the draft, including any unresolved states, and return `{schedule}`. No payload. Returns 409 NO_DRAFT or SCHEDULE_LOCKED.

Request

```http
POST /api/schedule/save
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Draft","saved":true,"counts":{"proposed":2,"conflict":0,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20","endsAt":"09:40","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 202","reason":null,"conflictWith":[]}]}}
```

## POST /api/schedule/confirm

Confirm a saved valid draft atomically under the shared campaign lock. Already confirmed returns `409 SCHEDULE_LOCKED` with empty `error.fields`. Otherwise the server rechecks live database state in the following precedence order and returns `409 CONFIRMATION_BLOCKED` with empty `error.fields` and `error.applicationIds` for the first failing gate:

1. Campaign phase is not `Closed` → `applicationIds: []`.
2. Any application remains `Pending` → sorted IDs of pending applications.
3. Zero applications are `Shortlisted` → `applicationIds: []`.
4. No schedule draft has been generated → sorted IDs of shortlisted applications.
5. Any shortlisted row is `Conflict` or `Unassigned` under current setup, availability and assignments → sorted IDs of blocking applications.
6. The draft has unsaved changes (`saved: false`) → `applicationIds: []`.

Request

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"CONFIRMATION_BLOCKED","applicationIds":[],"message":"Applications must be closed before confirmation.","fields":{}}}
```

## POST /api/demo/advance

Persisted demo clock transition (enabled in PA4 when `DEMO_ADVANCE_ENABLED=true`, the marking default). With no body, advances `Upcoming` to `00:00+07:00` on the opening date, `Open` to `00:00+07:00` on the day after closing, and `Closed` to `00:00+07:00` on the day after `interviewDate` once the schedule is confirmed. The updated timestamp persists in PostgreSQL across process restarts without reseeding, and no records are removed. Returns `{phase,now,canAdvance}` or `409 DEMO_PHASE_BLOCKED` when `DEMO_ADVANCE_ENABLED=false` or when no transition is available, including before the first publication.

Request

```http
POST /api/demo/advance
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"phase":"Closed","now":"2026-10-31T00:00:00+07:00","canAdvance":false}
```

## POST /api/schedule/confirm

Confirm after closing. UI reads the draft in GET /schedule for its summary before calling confirm. The campaign, setup, screening and schedule are read-only after success.

Request

```http
POST /api/schedule/confirm
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"schedule":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"status":"Confirmed","saved":true,"counts":{"proposed":2,"conflict":0,"unassigned":0,"total":2},"rows":[{"applicationId":"A01","interviewerId":"U-CONTENT","roomId":"R201","startsAt":"09:00","endsAt":"09:20","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"content","positionTitle":"Content","interviewerName":"Trần Bảo Ngọc","roomName":"Room 201","reason":null,"conflictWith":[]},{"applicationId":"A02","interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20","endsAt":"09:40","status":"Proposed","applicantName":"Nguyen Minh Student A","positionId":"communications","positionTitle":"Communications","interviewerName":"Phạm Đức Tùng","roomName":"Room 202","reason":null,"conflictWith":[]}]}}
```

## GET /api/schedule/export

Download CSV for the current table, including status and reason. Columns are Application ID, Applicant, Position, Interviewer, Room, Start, End, Status and Reason. Internal screening notes are never exported.

Request

```http
GET /api/schedule/export
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
```

## Changes

- 2026-12-05 — Converted the top `## PA4 example setup` prerequisites (`PATCH /api/screening/A01`, `A02`, `A03`) from a non-executable `text` block into executable `http` request/response pairs so isolated fresh-seed replay (`--only 06-schedules.md`) runs end-to-end without manual setup.
- 2026-12-02 — Added PA4 standalone fresh-seed setup prerequisites (including rejecting seeded `A03`), aggregate continuation notes, persisted PostgreSQL `POST /api/demo/advance` behavior, confirmation guard precedence, and explicit omission of `internalNote` without changing request or response shapes.
- 2026-11-26 — Documented that the demo clock is blocked before the first campaign publication.

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Allowed minute-precision manual edits within the draft window so partial overlaps can be detected and reported. The generator still uses the regular duration grid.

- 2026-11-26 — Added a runnable Unassigned response before the successful reassignment.
