# Final results and notifications

Executive result rows have `applicationId,positionTitle,applicantName,assessment,decision,publishedAt` for each shortlisted application with a confirmed interview. `decision` (`Pass` or `Fail`) and `publishedAt` (ISO 8601 timestamp) are nullable. `assessment` is null until submitted, then contains `score`, `feedback` and `submittedAt`. CV-rejected applications retain their screening status of `Rejected` in Applications and Screening. They are ineligible for a final decision, publication and a result notification. Applicant notifications contain `id,applicationId,positionTitle,result,publishedAt` and are visible only to the owner. The shared path, auth and server errors in the [API README](README.md) apply.

## PA#4 seed and replay setup

A01 (Content) and A02 (Communications) belong to Student A. These C11 examples require their confirmed interviews and submitted assessments. A03 is Student B's seeded Content application, rejected during CV screening. A04 is Student A's new Events submission when the [application example](04-applications.md#post-apiapplications) is run. Review A04 before confirmation if it exists. The setup below rejects it so only A01/A02 enter scheduling. Rejected A03 retains a null final result and no result notification.

### Standalone replay on a fresh PA4 seed

Start a fresh isolated database and Express process using the shared PA4 seed instructions when available. Execute the setup below explicitly. This table and its `text` request summaries are operator/shared-harness instructions. The course checker does not execute prose or these summaries. Its recognized request/response pairs start at `GET /api/results` below.

| Order | Real contract request and caller | Body or required observation |
|---|---|---|
| 1 | `POST /api/auth/login` for Executive, Student A and both Interviewers | Use the actual [login examples](01-auth.md) and capture the returned tokens. |
| 2 | `GET /api/campaign/public`, then Executive `GET /api/campaign` | A published campaign and Open phase. Verify the clock before advancing it. |
| 3 | Executive `PUT /api/interview-setup` | Use the full JSON in [Interview setup](03-interview-setup.md#put-apiinterview-setup), including morning availability, both rooms and the common 20-minute duration. |
| 4 | Optional Student A `POST /api/applications` | Use the first valid [Events submission](04-applications.md#post-apiapplications) while Open. It creates A04. Skip creating it if already present. |
| 5 | Executive screening updates | Send the JSON requests below. A03 starts as Student B's seed record and becomes Rejected during this step. Include A04 only if it was created. |
| 6 | Executive schedule operations | Generate, assign, save, close applications and confirm as shown below. Verify no application remains Pending and no conflict or unassigned row remains. |
| 7 | Executive `POST /api/demo/advance` after confirmation | Documented Closed → PostInterview transition. |
| 8 | Assigned Interviewer assessment submissions | Send both assessment bodies below. First successful submissions return 201. |
| 9 | Executive `GET /api/results` and each Applicant's `GET /api/notifications` | Exactly assessed A01/A02 with null decisions and publication timestamps, and empty notification arrays. Student B login requires the real PA4 seed credentials. |

Screening requests from [Screening](05-screening.md), with Executive Bearer auth and JSON content type.

```text
PATCH /api/screening/A01    {"decision":"Shortlisted"}
PATCH /api/screening/A02    {"decision":"Shortlisted"}
PATCH /api/screening/A03    {"decision":"Rejected"}
PATCH /api/screening/A04    {"decision":"Rejected"}  (only if A04 exists)
```

Schedule requests from [Schedules](06-schedules.md), all as Executive. Generation, assignment, save and confirmation expect 200.

```text
POST /api/schedule/generate
{"date":"2026-11-05","startsAt":"09:00","endsAt":"11:00","duration":20}

PUT /api/schedule/assignments/A02
{"interviewerId":"U-COMMS","roomId":"R202","startsAt":"09:20"}

POST /api/schedule/save
POST /api/demo/advance
POST /api/schedule/confirm
```

The no-body advance above moves Open → Closed. After confirmation, the separate no-body advance in step 7 moves Closed → PostInterview. The confirmed interviews are A01 at 09:00–09:20 in R201 and A02 at 09:20–09:40 in R202 on November 5, 2026. Verify the current phase before each transition. The Express owner must provide the agreed persisted clock/progression control if this documented mock control is unavailable. No reseed occurs within a replay.

Assessment requests from [Assessments](07-assessments.md#post-apiinterviewsa01assessment), with the assigned Interviewer's Bearer token and JSON content type.

```text
POST /api/interviews/A01/assessment    (int-content)
{"score":5,"feedback":"Strong preparation."}

POST /api/interviews/A02/assessment    (int-comms)
{"score":3,"feedback":"Develop clearer outreach examples."}
```

### Continuing after files 04–07

Skip standalone setup when replaying after [Applications](04-applications.md), [Screening](05-screening.md), [Schedules](06-schedules.md), and [Assessments](07-assessments.md) in order in the same process. Those examples create A04, reject A03/A04, confirm A01/A02 and submit both assessments. Check that state before continuing. Repeating setup after confirmation would attempt locked screening and duplicate assessments.

For an isolated replay, complete the API setup above and run `node tools/contract-check.mjs --base http://localhost:3001 --only 08-results.md` against the same Express process. The standard PA4 seed provides Student B credentials through the [demo accounts table](../../BACKEND.md#demo-accounts). Aggregate replay retains state across files. See the independently reset [C11/R8 HTTP cases and verification record](../../checks/pa4/c11-test-cases.md).

## GET /api/results

Executive only. Return `{results}` for shortlisted applications with confirmed interviews, including those awaiting an assessment. Return an empty array before confirmation.

Request

```http
GET /api/results
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"results":[{"applicationId":"A01","decision":null,"publishedAt":null,"positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}},{"applicationId":"A02","decision":null,"publishedAt":null,"positionTitle":"Communications","applicantName":"Nguyen Minh Student A","assessment":{"score":3,"feedback":"Develop clearer outreach examples.","submittedAt":"2026-11-06T00:00:00+07:00"}}]}
```

## PUT /api/results/A01

Executive only. `:id` is a case-sensitive application ID. For a known application, validate the required `decision` field before evaluating eligibility. A missing value or any value other than the strings `Pass` and `Fail` returns `400 VALIDATION_ERROR` with `error.fields.decision`. Record or revise an unpublished valid decision and return `200 {result}`.

Both result mutations return `404 APPLICATION_NOT_FOUND` for an unknown ID. For a publish request or a valid record request on a known application, check eligibility in this order and return `409` for the first failing condition. The `error.fields` object is empty for each of these errors.

| Code | Condition |
|---|---|
| `APPLICATION_NOT_SHORTLISTED` | CV screening status is anything other than `Shortlisted`. |
| `SCHEDULE_NOT_CONFIRMED` | The schedule is unconfirmed or lacks a confirmed interview for this application. |
| `ASSESSMENT_REQUIRED` | The confirmed interview has no submitted assessment. |

Recording a new value for an already published decision returns `409 RESULT_PUBLISHED`. This also applies when the submitted value matches the published decision.

Request

```http
PUT /api/results/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Pass"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result":{"applicationId":"A01","decision":"Pass","publishedAt":null,"positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}}}
```

## PUT /api/results/A02

Record the second outcome independently.

Request

```http
PUT /api/results/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Fail"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result":{"applicationId":"A02","decision":"Fail","publishedAt":null,"positionTitle":"Communications","applicantName":"Nguyen Minh Student A","assessment":{"score":3,"feedback":"Develop clearer outreach examples.","submittedAt":"2026-11-06T00:00:00+07:00"}}}
```

## PUT /api/results/A03

Attempt to assign a final decision to Student B's seeded Content application A03, rejected in the screening setup. Student A's new Events application is A04.

Request

```http
PUT /api/results/A03
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Fail"}
```

Response

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"APPLICATION_NOT_SHORTLISTED","message":"Only shortlisted applications can receive a final result.","fields":{}}}
```

## GET /api/notifications

Applicant only. Return the signed-in owner’s `{notifications}`, newest first. Only published results generate notifications.

Request

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications":[]}
```

## POST /api/applications/:id/result/publish

Executive only. `:id` is a case-sensitive application ID. No request body. Apply the shared result-mutation eligibility checks above. An eligible application with no recorded decision returns `409 RESULT_NOT_RECORDED` with empty `error.fields`.

Publish the selected application's recorded decision and return `200 {result}`. The first successful call makes the result visible on the owner's application and makes exactly one result notification visible to that owner. Publication and notification visibility take effect together. A repeat, including concurrent duplicate requests, returns the same `200 {result}` and original `publishedAt`, with the same notification. Other applications' drafts and publication timestamps are unaffected.

Publish A01 after recording drafts for both A01 and A02.

Request

```http
POST /api/applications/A01/result/publish
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result":{"applicationId":"A01","decision":"Pass","publishedAt":"2026-11-06T00:00:00+07:00","positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}}}
```

## GET /api/results

Check that A02 retains its draft decision with `publishedAt: null` after publishing A01.

Request

```http
GET /api/results
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"results":[{"applicationId":"A01","decision":"Pass","publishedAt":"2026-11-06T00:00:00+07:00","positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}},{"applicationId":"A02","decision":"Fail","publishedAt":null,"positionTitle":"Communications","applicantName":"Nguyen Minh Student A","assessment":{"score":3,"feedback":"Develop clearer outreach examples.","submittedAt":"2026-11-06T00:00:00+07:00"}}]}
```

## POST /api/applications/A01/result/publish

Retry publication and expect the original published row and timestamp.

Request

```http
POST /api/applications/A01/result/publish
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result":{"applicationId":"A01","decision":"Pass","publishedAt":"2026-11-06T00:00:00+07:00","positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}}}
```

## POST /api/applications/A03/result/publish

Attempt publication for Student B's CV-rejected Content application A03.

Request

```http
POST /api/applications/A03/result/publish
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 409 Conflict
Content-Type: application/json

{"error":{"code":"APPLICATION_NOT_SHORTLISTED","message":"Only shortlisted applications can receive a final result.","fields":{}}}
```

## GET /api/notifications

After A01 is published twice and A03 is refused, Student A has exactly one notification, for A01.

Request

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications":[{"applicationId":"A01","result":"Pass","id":"N-A01","positionTitle":"Content","publishedAt":"2026-11-06T00:00:00+07:00"}]}
```

## Changes

- 2026-12-04 — Specify that malformed decisions on known applications receive a field error before the result-eligibility checks.
- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Included screening-rejected applications in the C11 final outcome flow.
- 2026-11-26 — Replaced batch publication with idempotent per-application publication and restricted final results to shortlisted applications with confirmed interviews and submitted assessments, per the team’s C11 decision.
- 2026-12-01 — Documented PA#4 A03/A04 ownership and screening, standalone C11 prerequisites and continuation after files 04–07. Preserved the result API and A03 rejection controls and added draft isolation and publication-retry HTTP cases.
