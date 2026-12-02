# Interview setup

Setup contains the interview date, start and end times, duration, interviewer assignments and selected rooms. `catalog` includes `windows:[{id,startsAt,endsAt}]`, `rooms:[{id,name,availabilityIds}]` and `interviewers:[{id,name}]`. Window IDs are stable. A slot must fit entirely inside a selected window. Both endpoints require the `Executive` role (`401 UNAUTHENTICATED` without a valid token; `403 FORBIDDEN` for Applicants or Interviewers). Setup responses never include application records or internal screening notes.

## PA4 example setup

Both examples below run standalone on a fresh PA4 `standard` seed (`Open` phase at `2026-10-16T10:00:00+07:00`, published `sab-2026`, configured interview date `2026-11-05`) with no prior mutating requests. Sign in as `exec` via [Authentication](01-auth.md) before sending the requests below. On the separate `first-run` profile before the first campaign publication, `PUT /api/interview-setup` returns `409 CAMPAIGN_NOT_PUBLISHED`.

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

Replace the configuration in PostgreSQL and return `{setup,catalog}`. In PA4, saving persists across restarts, updates the shared campaign `interviewDate` atomically within the campaign transaction, and marks any existing unconfirmed draft schedule as unsaved (`saved: false`). Requires `date` later than the published application closing date and on or after the current persisted demo date, valid `startsAt` and `endsAt` with space for at least one full slot, `duration` `15`, `20` or `30`, `interviewers` (distinct known `Interviewer`-role account IDs with unique published `positionIds` and unique club `availabilityIds`), and `roomIds` (distinct existing rooms). Empty assignment and room arrays are allowed and can lead to unassigned rows during scheduling. Invalid fields or non-Interviewer IDs return `400 VALIDATION_ERROR` with dotted `error.fields` paths (`date`, `startsAt`, `endsAt`, `duration`, `interviewers`, `interviewers.<i>.id`, `interviewers.<i>.positionIds`, `interviewers.<i>.availabilityIds`, `roomIds`). Returns `401 UNAUTHENTICATED`, `403 FORBIDDEN`, `409 CAMPAIGN_NOT_PUBLISHED` before the first publication, or `409 SCHEDULE_LOCKED` after schedule confirmation.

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

- 2026-12-02 — Added PA4 standalone fresh-seed setup notes, PostgreSQL persistence and `interviewDate`/draft-invalidation behavior, and explicit auth/validation/lock error details without changing request or response shapes.
- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Clarified the interview date guard against the demo clock.
- 2026-11-26 — Documented the guard before the first publication when no positions are available.
