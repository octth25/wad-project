# Final results and notifications

Executive result rows have `applicationId,positionTitle,applicantName,assessment,decision,publishedAt` for each shortlisted application with a confirmed interview. `decision` (`Pass` or `Fail`) and `publishedAt` (ISO 8601 timestamp) are nullable. `assessment` is null until submitted, then contains `score`, `feedback` and `submittedAt`. CV-rejected applications retain their screening status of `Rejected` in Applications and Screening. They are ineligible for a final decision, publication and a result notification. Applicant notifications contain `id,applicationId,positionTitle,result,publishedAt` and are visible only to the owner. The shared path, auth and server errors in the [API README](README.md) apply.

## PA#4 seed and replay setup

A01 (Content) and A02 (Communications) belong to Student A. C11 requires their confirmed interviews and submitted assessments. The fresh standard seed also has A03, Student B's Content application. Reject it during screening to keep it out of scheduling and use it as the CV-rejected control below.

### Standalone replay on a fresh PA4 seed

Run `node tools/contract-check.mjs --base http://localhost:3001 --only 08-results.md` against freshly seeded Express with demo advance enabled. The checker uses the [demo accounts](../../BACKEND.md#demo-accounts) to sign in. The executable setup below prepares, confirms and assesses A01 and A02. A04 is absent because this replay starts with A01–A03.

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

### Setup: advance to PostInterview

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

### Setup: submit the Content interview assessment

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

### Setup: submit the Communications interview assessment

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

### Continuing after files 04–07

For manual replay on an existing session, continue at the results examples below after confirming A01/A02 and submitting both assessments. Review A04 before confirmation if resource 04 created it. The stock checker repeats executable setup in its aggregate run. Already-locked screening and scheduling writes return `409 SCHEDULE_LOCKED`, and repeated assessment submissions are refused. See the [independently reset C11 HTTP cases](../../checks/pa4/c11-test-cases.md).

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

- 2026-12-05 — Add executable screening, schedule, clock and assessment preparation for standalone fresh-seed replay.
- 2026-12-04 — Specify that malformed decisions on known applications receive a field error before the result-eligibility checks.
- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Included screening-rejected applications in the C11 final outcome flow.
- 2026-11-26 — Replaced batch publication with idempotent per-application publication and restricted final results to shortlisted applications with confirmed interviews and submitted assessments, per the team’s C11 decision.
- 2026-12-01 — Documented PA#4 A03/A04 ownership and screening, standalone C11 prerequisites and continuation after files 04–07. Preserved the result API and A03 rejection controls and added draft isolation and publication-retry HTTP cases.
