# Assigned interviews and assessments

Interview contains `id` equal to applicationId, `applicationId,positionId,positionTitle,applicantName,date,startsAt,endsAt,roomId,roomName,cv,assessment`. CV contains `name,mediaType,size`; assessment is null or `{score,feedback,submittedAt}`. All `/api/interviews*` endpoints require the `Interviewer` role (`401 UNAUTHENTICATED` without a valid token; `403 FORBIDDEN` for Executives or Applicants). Internal screening notes (including `A01`'s seeded Executive note `"Executive only: review Student A's writing sample."`) are strictly omitted at every depth from `GET /api/interviews/mine`, `GET /api/interviews/:id`, and `POST /api/interviews/:id/assessment` responses.

## PA4 example setup

Start from a fresh standard PA4 seed (`Open` phase at `2026-10-16T10:00:00+07:00`). The executable screening and scheduling requests below establish confirmed interviews for `A01` (`09:00–09:20`, `R201`, `U-CONTENT`) and `A02` (`09:20–09:40`, `R202`, `U-COMMS`) in the `Closed` phase so `07-assessments.md` replays cleanly on its own with `node tools/contract-check.mjs --base http://localhost:3001 --repo . --only 07-assessments.md`. In a single-seed aggregate run that already confirmed the schedule in [Schedules](06-schedules.md), these setup mutations would validly be blocked by `409 SCHEDULE_LOCKED`.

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

Reject Student B's seeded `A03` application so all applications are reviewed before confirmation.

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

### Setup: POST /api/schedule/generate

Generate the initial draft schedule for shortlisted `A01` and `A02`.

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

### Setup: PUT /api/schedule/assignments/A02

Assign `A02` to `U-COMMS` in `R202` at `09:20` so room details match the confirmed assessment example below.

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

### Setup: POST /api/schedule/save

Save the valid schedule draft before confirmation.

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

### Setup: POST /api/demo/advance

Advance the demo clock from `Open` to `Closed` (`2026-10-31T00:00:00+07:00`).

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

### Setup: POST /api/schedule/confirm

Confirm the saved schedule so `A01` and `A02` appear in the assigned interviewer views.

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

## GET /api/interviews/mine

Return `{interviews}` of only this interviewer's confirmed assignments, ordered by start time, or an empty list before confirmation.

Request

```http
GET /api/interviews/mine
Authorization: Bearer {{token:int-content}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"interviews":[{"id":"A01","startsAt":"09:00","endsAt":"09:20","assessment":null,"applicationId":"A01","positionId":"content","positionTitle":"Content","applicantName":"Nguyen Minh Student A","date":"2026-11-05","roomId":"R201","roomName":"Room 201","cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600}}]}
```

## GET /api/interviews/A01

Return `{interview}` for an assigned confirmed interview. Returns 404 INTERVIEW_NOT_FOUND if no confirmed row exists, 403 FORBIDDEN if another interviewer is assigned.

Request

```http
GET /api/interviews/A01
Authorization: Bearer {{token:int-content}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"interview":{"id":"A01","roomId":"R201","applicationId":"A01","positionId":"content","positionTitle":"Content","applicantName":"Nguyen Minh Student A","date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","roomName":"Room 201","cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"assessment":null}}
```

## POST /api/demo/advance

Advance the confirmed flow past the interview date. See [Schedules](06-schedules.md).

Request

```http
POST /api/demo/advance
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"phase":"PostInterview","now":"2026-11-06T00:00:00+07:00","canAdvance":false}
```

## POST /api/interviews/A01/assessment

Submit one immutable assessment for the assigned confirmed interview. Body requires integer `score` `1–5` and trimmed `feedback` string `1–2000` chars. Returns `201 {interview}` with `submittedAt` taken from the persisted clock (`now`) and persists across restarts. Checks run in this order:

1. `404 INTERVIEW_NOT_FOUND` — no confirmed interview exists for `:id` (including before confirmation).
2. `403 FORBIDDEN` — the confirmed interview is assigned to another interviewer.
3. `409 ASSESSMENT_EXISTS` — an assessment already exists for this interview (concurrent or repeated submissions never modify the recorded `score`, `feedback` or `submittedAt`).
4. `409 INTERVIEW_NOT_FINISHED` — persisted `now` is earlier than the interview's end time (`<date>T<endsAt>:00+07:00`).
5. `400 VALIDATION_ERROR` — invalid `score` or `feedback` fields.

The response never exposes `internalNote`.

Request

```http
POST /api/interviews/A01/assessment
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"score":5,"feedback":"Strong preparation."}
```

Response

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"interview":{"id":"A01","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"},"applicationId":"A01","positionId":"content","positionTitle":"Content","applicantName":"Nguyen Minh Student A","date":"2026-11-05","startsAt":"09:00","endsAt":"09:20","roomId":"R201","roomName":"Room 201","cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600}}}
```

## POST /api/interviews/A02/assessment

Assess the second interview using its assigned interviewer.

Request

```http
POST /api/interviews/A02/assessment
Authorization: Bearer {{token:int-comms}}
Content-Type: application/json

{"score":3,"feedback":"Develop clearer outreach examples."}
```

Response

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"interview":{"id":"A02","assessment":{"score":3,"feedback":"Develop clearer outreach examples.","submittedAt":"2026-11-06T00:00:00+07:00"},"applicationId":"A02","positionId":"communications","positionTitle":"Communications","applicantName":"Nguyen Minh Student A","date":"2026-11-05","startsAt":"09:20","endsAt":"09:40","roomId":"R202","roomName":"Room 202","cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600}}}
```

## Changes

- 2026-12-05 — Converted the top `## PA4 example setup` prerequisites (screening `A01`–`A03`, schedule generate/reassign/save, demo advance to `Closed`, and schedule confirm) from a non-executable `text` block into executable `http` request/response pairs so isolated fresh-seed replay (`--only 07-assessments.md`) runs end-to-end without manual setup.
- 2026-12-02 — Added PA4 standalone fresh-seed setup prerequisites (including `A03` rejection and `A02` room `R202` assignment), aggregate continuation notes, explicit assessment error precedence, single-submission immutability, and explicit S4 omission of `A01`'s seeded `internalNote` without changing request or response shapes.
- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
