# Interview setup

Setup contains the interview date, start and end times, duration, interviewer assignments and selected rooms. `catalog` includes `windows:[{id,startsAt,endsAt}]`, `rooms:[{id,name,availabilityIds}]` and `interviewers:[{id,name}]`. Window IDs are stable. A slot must fit entirely inside a selected window.

## GET /api/interview-setup

Return `{setup,catalog}`.

Request

```http
GET /api/interview-setup
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"interviewers":[{"id":"U-CONTENT","positionIds":["content","events"],"availabilityIds":["morning"]},{"id":"U-COMMS","positionIds":["communications"],"availabilityIds":["morning"]}],"roomIds":["R201","R202"]},"catalog":{"windows":[{"id":"morning","startsAt":"09:00","endsAt":"11:00"},{"id":"afternoon","startsAt":"13:00","endsAt":"15:00"}],"rooms":[{"id":"R201","name":"Room 201","availabilityIds":["morning","afternoon"]},{"id":"R202","name":"Room 202","availabilityIds":["morning"]}],"interviewers":[{"id":"U-CONTENT","name":"Trần Bảo Ngọc"},{"id":"U-COMMS","name":"Phạm Đức Tùng"}]}}
```

## PUT /api/interview-setup

Replace the configuration and return `{setup,catalog}`. Requires date later than the published application closing date and on or after the current demo date, valid `startsAt` and `endsAt` with space for a full slot, duration 15, 20 or 30, `interviewers` (known interviewer IDs with unique `positionIds` and `availabilityIds`), and `roomIds` (distinct existing rooms). Empty assignment and room arrays can lead to unassigned rows. Invalid fields return 400. Returns 409 CAMPAIGN_NOT_PUBLISHED before the first publication or 409 SCHEDULE_LOCKED after confirmation.

Request

```http
PUT /api/interview-setup
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"interviewers":[{"id":"U-CONTENT","positionIds":["content","events"],"availabilityIds":["morning"]},{"id":"U-COMMS","positionIds":["communications"],"availabilityIds":["morning"]}],"roomIds":["R201","R202"]}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"setup":{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20,"interviewers":[{"id":"U-CONTENT","positionIds":["content","events"],"availabilityIds":["morning"]},{"id":"U-COMMS","positionIds":["communications"],"availabilityIds":["morning"]}],"roomIds":["R201","R202"]},"catalog":{"windows":[{"id":"morning","startsAt":"09:00","endsAt":"11:00"},{"id":"afternoon","startsAt":"13:00","endsAt":"15:00"}],"rooms":[{"id":"R201","name":"Room 201","availabilityIds":["morning","afternoon"]},{"id":"R202","name":"Room 202","availabilityIds":["morning"]}],"interviewers":[{"id":"U-CONTENT","name":"Trần Bảo Ngọc"},{"id":"U-COMMS","name":"Phạm Đức Tùng"}]}}
```

## Changes

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Clarified the interview date guard against the demo clock.
- 2026-11-26 — Documented the guard before the first publication when no positions are available.
