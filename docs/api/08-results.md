# Final results and notifications

Executive result rows have `applicationId,positionTitle,applicantName,assessment,decision,publishedAt` for each shortlisted application with a confirmed interview. `decision` (`Pass` or `Fail`) and `publishedAt` (ISO 8601 timestamp) are nullable. `assessment` is null until submitted, then contains `score`, `feedback` and `submittedAt`. CV-rejected applications retain their screening status of `Rejected` in Applications and Screening. They are ineligible for a final decision, publication and a result notification. Applicant notifications contain `id,applicationId,positionTitle,result,publishedAt` and are visible only to the owner. The shared path, auth and server errors in the [API README](README.md) apply.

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

Executive only. `:id` is a case-sensitive application ID. The JSON object requires `decision` as the string `Pass` or `Fail`. Record or revise an unpublished decision and return `200 {result}`. Returns `400 VALIDATION_ERROR` for invalid fields, including `decision`.

Both result mutations return `404 APPLICATION_NOT_FOUND` for an unknown ID. For a known application, check eligibility in this order and return `409` for the first failing condition. The `error.fields` object is empty for each of these errors.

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

Attempt to assign a final decision to the CV-rejected application from the screening examples.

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

Attempt publication for the CV-rejected application.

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

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Included screening-rejected applications in the C11 final outcome flow.
- 2026-11-26 — Replaced batch publication with idempotent per-application publication and restricted final results to shortlisted applications with confirmed interviews and submitted assessments, per the team’s C11 decision.
