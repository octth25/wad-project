# ClubFlow API contract

Base path is `/api`. JSON requests use `Content-Type: application/json`, UTF-8 and object bodies. PDF and CSV responses use their own media types. IDs are case-sensitive strings. Dates are real `YYYY-MM-DD` values, local clock times are `HH:mm` in Asia/Ho_Chi_Minh (UTC+07:00), and timestamps use ISO 8601 with an offset. Closing dates are inclusive. Interview intervals are start-inclusive and end-exclusive.

Protected calls use `Authorization: Bearer <token>`. Roles are `Executive`, `Applicant` and `Interviewer`. User contains string `id`, `name`, `email` and `role`. In PA4 the token is an opaque, expiring JWT and protected requests revalidate it. The React client uses a same-origin `/api` proxy. The Express API sends no CORS permission headers. Demo sign-out clears the client session. See [Authentication](01-auth.md) and [PA3 demo account aliases](../../FRONTEND.md#demo-accounts).

| HTTP | Meaning |
|---|---|
| 200 | Successful query or change |
| 201 | New application or interview assessment |
| 400 | Invalid payload, field, query, URL encoding or reference in the request body |
| 401 | Missing or invalid token on a protected request, or invalid credentials |
| 403 | Valid token with an unauthorized role or record ownership |
| 404 | Unknown route/entity, unpublished public campaign or unconfirmed interview |
| 409 | Current lifecycle or state blocks the change, including a duplicate application |
| 413 | PA4 request body exceeds the shared JSON parser limit |
| 500 | Internal failure, or PA3 mock error mode |

Errors use `{"error":{"code":"VALIDATION_ERROR","message":"Check the submitted fields.","fields":{"departments.0.positions.1.quota":"Use a positive integer."}}}`. Codes are stable strings. Field names use dotted paths and zero-based array indexes, with `body` for malformed JSON. The `fields` object is empty for non-field errors. Shared codes include `INVALID_PATH` (400), `UNAUTHENTICATED` (401), `FORBIDDEN` (403), `ROUTE_NOT_FOUND` (404), and `MOCK_ERROR` or `INTERNAL_ERROR` (500). Confirmation errors can include `applicationIds` (array of strings) inside `error`. Each resource lists additional lifecycle errors. JSON requests are limited to 8 MiB and decoded PDFs to 5 MiB.

In PA4, a duplicate application returns `409 APPLICATION_ALREADY_EXISTS` with the caller's existing application ID in `error.existingApplicationId` and an empty `error.fields` object. The owning Applicant can recover the existing application using `positionId` alone, including after closure. A new submission returns `201 {application,existing:false}`. See [Applications](04-applications.md) for the response examples.

## Endpoint index

Paths below include the `/api` base.

| Method and path | Role | Contract |
|---|---|---|
| `POST /api/auth/login` | Public | [01-auth](01-auth.md) |
| `GET /api/auth/me` | All signed-in roles | [01-auth](01-auth.md) |
| `GET /api/campaign/public` | Public | [02-campaigns](02-campaigns.md) |
| `GET /api/campaign` | Executive | [02-campaigns](02-campaigns.md) |
| `PUT /api/campaign/draft` | Executive | [02-campaigns](02-campaigns.md) |
| `POST /api/campaign/publish` | Executive | [02-campaigns](02-campaigns.md) |
| `POST /api/demo/advance` | Executive | [06-schedules](06-schedules.md) |
| `GET /api/interview-setup` | Executive | [03-interview-setup](03-interview-setup.md) |
| `PUT /api/interview-setup` | Executive | [03-interview-setup](03-interview-setup.md) |
| `GET /api/application-options` | Applicant | [04-applications](04-applications.md) |
| `POST /api/applications` | Applicant | [04-applications](04-applications.md) |
| `GET /api/applications/mine` | Applicant | [04-applications](04-applications.md) |
| `GET /api/applications/:id` | Executive, owning Applicant | [04-applications](04-applications.md) |
| `GET /api/applications/:id/cv` | Executive, owning Applicant, assigned Interviewer after confirmation | [04-applications](04-applications.md) |
| `GET /api/screening` | Executive | [05-screening](05-screening.md) |
| `PATCH /api/screening/:id` | Executive | [05-screening](05-screening.md) |
| `GET /api/screening/export` | Executive | [05-screening](05-screening.md) |
| `GET /api/schedule` | Executive | [06-schedules](06-schedules.md) |
| `POST /api/schedule/generate` | Executive | [06-schedules](06-schedules.md) |
| `PUT /api/schedule/assignments/:id` | Executive | [06-schedules](06-schedules.md) |
| `POST /api/schedule/save` | Executive | [06-schedules](06-schedules.md) |
| `POST /api/schedule/confirm` | Executive | [06-schedules](06-schedules.md) |
| `GET /api/schedule/export` | Executive | [06-schedules](06-schedules.md) |
| `GET /api/interviews/mine` | Interviewer | [07-assessments](07-assessments.md) |
| `GET /api/interviews/:id` | Assigned Interviewer | [07-assessments](07-assessments.md) |
| `POST /api/interviews/:id/assessment` | Assigned Interviewer | [07-assessments](07-assessments.md) |
| `GET /api/results` | Executive | [08-results](08-results.md) |
| `PUT /api/results/:id` | Executive | [08-results](08-results.md) |
| `POST /api/applications/:id/result/publish` | Executive | [08-results](08-results.md) |
| `GET /api/notifications` | Applicant | [08-results](08-results.md) |

## Running the examples

For PA4, stop Express and run `npm run seed` in `server/` on the dedicated demo database to restore the standard profile before each independent resource replay. Restart Express with the same settings. Run the default course checker separately against a single fresh seed for aggregate coverage. JWT values in auth examples are illustrative, so run the checker in its default mode and verify signature and expiry separately. The [PA4 integration interfaces](../superpowers/plans/2026-12-01-pa4-phuc-interfaces.md) define the implementation and peer dependencies.

### PA3 mock

Use the default seeded startup scenario for this checker. The optional `MOCK_SCENARIO=first-run` is a separate initial state for the full create-to-results demo, on the same API and with the same single campaign identity. Before the first publication there is no public campaign or application. `MOCK_MODE` still selects response behavior independently.

Use a fresh normal server. Read this README first, then run the request and response pairs in filename and top-to-bottom order. Substitute `{{token:exec}}`, `{{token:studentA}}`, `{{token:int-content}}` and `{{token:int-comms}}` with the tokens from the corresponding sign-ins. HTTP response examples show status, relevant headers and full JSON fields. For PDF and CSV examples the checker compares status and notes the presence of a body. Verify the media type and content separately. The repository integration suite replays these exchanges in order, checks JSON values, and tests guards and modes separately.

Normal responses use about 150 ms latency. Slow mode uses about 2 seconds. Error mode returns a common 500 error for every request except sign-in. Empty mode returns empty arrays recursively in JSON responses while preserving objects and stored state. Collection totals are zero when their collections are empty. CSV exports in empty mode return the header only. Restart the process to change modes or reset state. Demo tokens survive a restart with the same account seed.

## Changes

- 2026-12-02 — Documented explicit CLI reset between independent checker replays. No HTTP response shapes changed.
- 2026-12-01 — Documented PA4 shared HTTP, JWT, CORS, replay, the agreed R3 dependency and the platform handoff. The endpoint index retains all 30 paths. Express also uses the existing demo advance route under explicit configuration.
- 2026-11-26 — Initial endpoint index, shared types and response conventions for PA#3.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Documented non-JSON checker notes and the shared URL encoding error.
- 2026-11-26 — Documented default seed and first-run startup scenarios without changing the endpoint table.
- 2026-11-26 — Updated the C11 endpoint index for per-application publication, per the team’s C11 decision.
- 2026-11-30 — Updated the HTTP status summary for the PA#4 R3 duplicate application response. See [Applications](04-applications.md) for the error shape and example.
- 2026-12-01 — Documented `error.existingApplicationId` as an additional error field on the PA#4 duplicate application response.
