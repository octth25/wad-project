# Interview schedules and demo clock

Schedule contains `status` (NotGenerated, Draft or Confirmed), `date,startsAt,endsAt,duration,saved,rows,counts`. Each row represents one currently Shortlisted application with `applicationId,applicantName,positionId,positionTitle,interviewerId,interviewerName,roomId,roomName,startsAt,endsAt,status,reason,conflictWith`. Unassigned slot and resource fields are null, `reason` describes the blocker, and `conflictWith` lists affected application IDs. Counts are `proposed,conflict,unassigned,total`. Valid rows remain Proposed after confirmation with the separate schedule-level Confirmed status. One overlapping interval with a shared applicant, interviewer or room marks both rows Conflict.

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

Confirm a saved valid draft. Returns 409 CONFIRMATION_BLOCKED until the campaign is closed, all applications are reviewed, at least one shortlist exists, and every shortlisted application is validly assigned without conflicts. The error includes relevant applicationIds, or an empty list for phase/save blockers. Already confirmed returns 409 SCHEDULE_LOCKED.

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

Mock-only control. With no body, move Upcoming to opening or Open to 00:00 on the day after closing. Closed can advance to the day after the interview once confirmed. No records are removed. Returns `{phase,now,canAdvance}` or 409 DEMO_PHASE_BLOCKED when no transition is available, including before the first publication.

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

Download CSV for the current table, including status and reason. Columns are Application ID, Applicant, Position, Interviewer, Room, Start, End, Status and Reason.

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

- 2026-11-26 — Documented that the demo clock is blocked before the first campaign publication.

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Allowed minute-precision manual edits within the draft window so partial overlaps can be detected and reported. The generator still uses the regular duration grid.

- 2026-11-26 — Added a runnable Unassigned response before the successful reassignment.
