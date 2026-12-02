# Campaigns

Campaign contains string `id`, `title`, `description`, `instructions`, `opensOn`, `closesOn`, `club:{id,name}`, and `departments`. Each department has string `id`, `name` and a `positions` array. Positions contain string `id`, `title`, `description`, `requirements` and integer `quota`. The published snapshot has `status: Published` and `acceptingApplications` (boolean). Phase is `NotPublished`, `Upcoming`, `Open`, `Closed` or `PostInterview`. The working copy has `status: Draft`. Preview uses the saved draft locally. In PA4 each snapshot and demo time persist in PostgreSQL. `canAdvance` also requires `DEMO_ADVANCE_ENABLED=true`. The existing [Schedules](06-schedules.md) endpoint describes transitions. PA4 uses the same transition response and refuses advance with `409 DEMO_PHASE_BLOCKED` when disabled.

## GET /api/campaign/public

Return `{campaign}` for the published snapshot. Returns 404 CAMPAIGN_NOT_PUBLISHED if absent.

Request

```http
GET /api/campaign/public
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"sab-2026","club":{"id":"sab","name":"Student Activities Board — SAB"},"title":"SAB Recruitment 2026","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-10-30","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}],"status":"Published","acceptingApplications":true}}
```

## GET /api/campaign

Return `{published,draft,phase,now,canAdvance,club,interviewDate,locked}`. Either snapshot can be null. When no campaign has been published, the phase is `NotPublished` and `canAdvance` is false, even if a draft exists. `now` is the demo timestamp, `club` is the fixed `{id,name}` host even before the first draft, and `interviewDate` is the configured ISO calendar date. `locked` is true after interview schedule confirmation. The editor is read-only when locked, but the demo clock may still advance.

Request

```http
GET /api/campaign
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"published":{"id":"sab-2026","club":{"id":"sab","name":"Student Activities Board — SAB"},"title":"SAB Recruitment 2026","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-10-30","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}],"status":"Published","acceptingApplications":true},"draft":null,"phase":"Open","now":"2026-10-16T10:00:00+07:00","canAdvance":true,"club":{"id":"sab","name":"Student Activities Board — SAB"},"interviewDate":"2026-11-05","locked":false}
```

## PUT /api/campaign/draft

Save a working copy with dates that are ordered but still conflict with the interview configuration.

Request

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"title":"SAB Recruitment 2026","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-11-05","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}]}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"draft":{"id":"sab-2026","club":{"id":"sab","name":"Student Activities Board — SAB"},"title":"SAB Recruitment 2026","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-11-05","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}],"status":"Draft"}}
```

## POST /api/campaign/publish

Refuse to publish if the closing date reaches the configured interview date. The published campaign and the working copy are unchanged.

Request

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 400 Bad Request
Content-Type: application/json

{"error":{"code":"VALIDATION_ERROR","message":"Check the submitted fields.","fields":{"closesOn":"Close applications before the interview date."}}}
```

## PUT /api/campaign/draft

Save the working copy for preview, including the first draft when no published campaign exists. Body requires title (1–120 chars), description and instructions (1–2000 chars each), valid opening and closing dates with opening no later than closing, and nonempty departments and positions (max 30 per array). Department name and position title are 1–120 chars. Position description and requirements are 1–2000 chars. Quota is an integer from 1 to 500. Department and position IDs are unique within their respective collections and match `[a-z0-9-]{1,40}`. The server assigns the one campaign ID and the fixed SAB club. Invalid fields return 400 and preserve the saved copy. After confirmation, saving returns 409 SCHEDULE_LOCKED.

Request

```http
PUT /api/campaign/draft
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"title":"SAB Recruitment 2026","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-10-30","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}]}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"draft":{"id":"sab-2026","club":{"id":"sab","name":"Student Activities Board — SAB"},"title":"SAB Recruitment 2026","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-10-30","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}],"status":"Draft"}}
```

## POST /api/campaign/publish

Publish the saved draft and clear it as one transaction. Requires no request body. Returns `{campaign}`. The first publication exposes the campaign without creating applications. Publishing a later working copy preserves the campaign ID and stable position references. Returns 409 NO_DRAFT when missing, SCHEDULE_LOCKED when confirmed, or CAMPAIGN_IN_USE if a submitted position is moved or removed, a submission is outside the revised window, or application dates change after closing. The close date must precede the configured interview date (400 field error). A failed publication preserves both snapshots.

Request

```http
POST /api/campaign/publish
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaign":{"id":"sab-2026","club":{"id":"sab","name":"Student Activities Board — SAB"},"title":"SAB Recruitment 2026","description":"Join SAB to plan activities and tell student stories.","instructions":"Upload a PDF CV and write a motivation statement.","opensOn":"2026-10-15","closesOn":"2026-10-30","departments":[{"id":"media","name":"Media & Communications","positions":[{"id":"content","title":"Content","quota":3,"description":"Write student stories.","requirements":"Clear writing."},{"id":"communications","title":"Communications","quota":2,"description":"Coordinate outreach.","requirements":"Team communication."}]},{"id":"operations","name":"Event Operations","positions":[{"id":"events","title":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","quota":5,"description":"Plan campus events.","requirements":"Organization skills."}]}],"status":"Published","acceptingApplications":true}}
```

## Changes

- 2026-12-01 — Specified PA4 persistence, draft preview, atomic publication and failure preservation, position references and the demo enable flag without altering the JSON shape.
- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.

- 2026-11-26 — Added an executable failed-publish case for date validation.
- 2026-11-26 — Documented the first-publication lifecycle and added club, interview date and lock metadata so the Executive editor can start from an empty state and reflect confirmed schedules.
