# ClubFlow PA#3 API contract

Base path is `/api`. JSON requests use `Content-Type: application/json`, UTF-8 and object bodies. PDF and CSV responses use their own media types. IDs are case-sensitive strings. Dates are real `YYYY-MM-DD` values, local clock times are `HH:mm` in Asia/Ho_Chi_Minh (UTC+07:00), and timestamps use ISO 8601 with an offset. Closing dates are inclusive. Interview intervals are start-inclusive and end-exclusive.

Protected calls use `Authorization: Bearer <token>`. Roles are `Executive`, `Applicant` and `Interviewer`. User contains string `id`, `name`, `email` and `role`. Demo account aliases are in [FRONTEND.md](../../FRONTEND.md#demo-accounts). Demo sign-out clears the client session.

| HTTP | Meaning |
|---|---|
| 200 | Successful query or change, including returning an existing application |
| 201 | New application or interview assessment |
| 400 | Invalid payload, field, query or reference in the request body |
| 401 | Missing or invalid token on a protected request, or invalid credentials |
| 403 | Valid token with an unauthorized role or record ownership |
| 404 | Unknown route/entity, unpublished public campaign or unconfirmed interview |
| 409 | Current lifecycle or state blocks the change |
| 500 | Mock error mode or internal failure |

Errors use `{"error":{"code":"VALIDATION_ERROR","message":"Check the submitted fields.","fields":{"departments.0.positions.1.quota":"Use a positive integer."}}}`. Codes are stable strings. Field names use dotted paths and zero-based array indexes, with `body` for malformed JSON. The `fields` object is empty for non-field errors. Confirmation errors can include `applicationIds` (array of strings) inside `error`. Each resource lists additional lifecycle errors. JSON requests are limited to 8 MiB and decoded PDFs to 5 MiB.

## Endpoint index

Paths below omit the `/api` base.

| Method and path | Role | Contract |
|---|---|---|
| `POST /auth/login` | Public | [01-auth](01-auth.md) |
| `GET /auth/me` | All signed-in roles | [01-auth](01-auth.md) |
| `GET /campaign/public` | Public | [02-campaigns](02-campaigns.md) |
| `GET /campaign` | Executive | [02-campaigns](02-campaigns.md) |
| `PUT /campaign/draft` | Executive | [02-campaigns](02-campaigns.md) |
| `POST /campaign/publish` | Executive | [02-campaigns](02-campaigns.md) |
| `POST /demo/advance` | Executive | [06-schedules](06-schedules.md) |
| `GET /interview-setup` | Executive | [03-interview-setup](03-interview-setup.md) |
| `PUT /interview-setup` | Executive | [03-interview-setup](03-interview-setup.md) |
| `GET /application-options` | Applicant | [04-applications](04-applications.md) |
| `POST /applications` | Applicant | [04-applications](04-applications.md) |
| `GET /applications/mine` | Applicant | [04-applications](04-applications.md) |
| `GET /applications/:id` | Executive, owning Applicant | [04-applications](04-applications.md) |
| `GET /applications/:id/cv` | Executive, owning Applicant, assigned Interviewer after confirmation | [04-applications](04-applications.md) |
| `GET /screening` | Executive | [05-screening](05-screening.md) |
| `PATCH /screening/:id` | Executive | [05-screening](05-screening.md) |
| `GET /screening/export` | Executive | [05-screening](05-screening.md) |
| `GET /schedule` | Executive | [06-schedules](06-schedules.md) |
| `POST /schedule/generate` | Executive | [06-schedules](06-schedules.md) |
| `PUT /schedule/assignments/:id` | Executive | [06-schedules](06-schedules.md) |
| `POST /schedule/save` | Executive | [06-schedules](06-schedules.md) |
| `POST /schedule/confirm` | Executive | [06-schedules](06-schedules.md) |
| `GET /schedule/export` | Executive | [06-schedules](06-schedules.md) |
| `GET /interviews/mine` | Interviewer | [07-assessments](07-assessments.md) |
| `GET /interviews/:id` | Assigned Interviewer | [07-assessments](07-assessments.md) |
| `POST /interviews/:id/assessment` | Assigned Interviewer | [07-assessments](07-assessments.md) |
| `GET /results` | Executive | [08-results](08-results.md) |
| `PUT /results/:id` | Executive | [08-results](08-results.md) |
| `POST /results/publish` | Executive | [08-results](08-results.md) |
| `GET /notifications` | Applicant | [08-results](08-results.md) |

## Running the examples

Use a fresh normal server. Read this README first, then run the request and response pairs in filename and top-to-bottom order. Substitute `{{token:exec}}`, `{{token:studentA}}`, `{{token:int-content}}` and `{{token:int-comms}}` with the tokens from the corresponding sign-ins. HTTP response examples show status, relevant headers and significant JSON fields. The resource sections define the full shapes. For binary and CSV examples, check the media type. The repository integration suite replays these exchanges in order, checks JSON values, and tests guards and modes separately.

Normal responses use about 150 ms latency. Slow mode uses about 2 seconds. Error mode returns a common 500 error for every request except sign-in. Empty mode returns empty arrays recursively in successful responses while preserving objects and stored state. Collection totals are zero when their collections are empty. CSV exports in empty mode return the header only. Restart the process to change modes or reset state. Demo tokens survive a restart with the same account seed.

## Changes

- 2026-11-26 — Initial endpoint index, shared types and response conventions for PA#3.
