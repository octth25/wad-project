# Assigned interviews and assessments

Interview contains `id` equal to applicationId, `applicationId,positionId,positionTitle,applicantName,date,startsAt,endsAt,roomId,roomName,cv,assessment`. CV contains `name,mediaType,size`; assessment is null or `{score,feedback,submittedAt}`. All `/api/interviews*` endpoints require the `Interviewer` role (`401 UNAUTHENTICATED` without a valid token; `403 FORBIDDEN` for Executives or Applicants). Internal screening notes (including `A01`'s seeded Executive note `"Executive only: review Student A's writing sample."`) are strictly omitted at every depth from `GET /api/interviews/mine`, `GET /api/interviews/:id`, and `POST /api/interviews/:id/assessment` responses.

## PA4 example setup

### Standalone replay on a fresh PA4 seed

Start a fresh isolated PostgreSQL database with the standard PA4 seed (`Open` phase at `2026-10-16T10:00:00+07:00`). Execute the prerequisites below before running `07-assessments.md` alone. The summary uses non-executable `text` blocks so `tools/contract-check.mjs` does not replay them in aggregate mode; recognized `http` examples begin at `GET /api/interviews/mine`.

| Order | Real contract request and caller | Required effect |
|---|---|---|
| 1 | `POST /api/auth/login` for `exec`, `int-content`, `int-comms` | Capture tokens from [Authentication](01-auth.md). |
| 2 | Executive screening updates | Shortlist `A01` (preserving its seeded internal note) and `A02`; reject `A03` (and `A04` if present). |
| 3 | Executive schedule generate, reassign `A02` to `R202`, save, advance `Open → Closed`, and confirm | Produces confirmed `A01` (`09:00–09:20`, `R201`, `U-CONTENT`) and `A02` (`09:20–09:40`, `R202`, `U-COMMS`) in `Closed` phase (`2026-10-31T00:00:00+07:00`). |

Screening and schedule requests from [Screening](05-screening.md) and [Schedules](06-schedules.md), all as `exec` with `Content-Type: application/json` where a body is shown:

```text
PATCH /api/screening/A01    {"decision":"Shortlisted"}
PATCH /api/screening/A02    {"decision":"Shortlisted"}
PATCH /api/screening/A03    {"decision":"Rejected"}
PATCH /api/screening/A04    {"decision":"Rejected"}  (only if A04 exists)

POST /api/schedule/generate
{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}

PUT /api/schedule/assignments/A02
{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}

POST /api/schedule/save
POST /api/demo/advance
POST /api/schedule/confirm
```

### Continuing after files 04–06

Skip the standalone setup above when replaying sequentially after [Applications](04-applications.md), [Screening](05-screening.md), and [Schedules](06-schedules.md) in the same process. `06-schedules.md` already confirmed `A01` (`R201`, `09:00–09:20`) and `A02` (`R202`, `09:20–09:40`) in the `Closed` phase; repeating screening or scheduling setup after confirmation would validly fail with `409 SCHEDULE_LOCKED`.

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

- 2026-12-02 — Added PA4 standalone fresh-seed setup prerequisites (including `A03` rejection and `A02` room `R202` assignment), aggregate continuation notes, explicit assessment error precedence, single-submission immutability, and explicit S4 omission of `A01`'s seeded `internalNote` without changing request or response shapes.
- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
