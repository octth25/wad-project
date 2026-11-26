# Final results and notifications

Executive result rows have `applicationId,positionTitle,applicantName,assessment,decision,publishedAt` for each reviewed application once the schedule is confirmed, with decision and publishedAt null initially. Assessment is null or contains score, feedback and submittedAt. Applicant notifications contain `id,applicationId,positionTitle,result,publishedAt` and are visible only to the owner.

## GET /api/results

Return `{results}` for reviewed applications, or an empty array before confirmation.

Request

```http
GET /api/results
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"results":[{"applicationId":"A01","decision":null,"publishedAt":null,"positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}},{"applicationId":"A02","decision":null,"publishedAt":null,"positionTitle":"Communications","applicantName":"Nguyen Minh Student A","assessment":{"score":3,"feedback":"Develop clearer outreach examples.","submittedAt":"2026-11-06T00:00:00+07:00"}},{"applicationId":"A03","decision":null,"publishedAt":null,"positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","applicantName":"Nguyen Minh Student A","assessment":null}]}
```

## PUT /api/results/A01

Record or revise an unpublished decision (body `decision: Pass | Fail`) after schedule confirmation. A shortlisted application requires an assessment. A screening-rejected application can receive Fail only. Returns `{result}`, 400 for invalid fields, 404 APPLICATION_NOT_FOUND, 409 SCHEDULE_NOT_CONFIRMED, ASSESSMENT_REQUIRED or RESULT_PUBLISHED.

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

A screening-rejected application can receive a published Fail independently, with no assessment.

Request

```http
PUT /api/results/A03
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Fail"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"result":{"applicationId":"A03","decision":"Fail","publishedAt":null,"positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","applicantName":"Nguyen Minh Student A","assessment":null}}
```

## GET /api/notifications

Return `{notifications}`, newest first. Draft results do not generate notifications.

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

## POST /api/results/publish

Publish all currently drafted unpublished results atomically. No body. Returns `{results}` for newly published rows or 409 NO_RESULTS_TO_PUBLISH. Each published row creates one in-app notification for that application's owner.

Request

```http
POST /api/results/publish
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"results":[{"applicationId":"A01","decision":"Pass","publishedAt":"2026-11-06T00:00:00+07:00","positionTitle":"Content","applicantName":"Nguyen Minh Student A","assessment":{"score":5,"feedback":"Strong preparation.","submittedAt":"2026-11-06T00:00:00+07:00"}},{"applicationId":"A02","decision":"Fail","publishedAt":"2026-11-06T00:00:00+07:00","positionTitle":"Communications","applicantName":"Nguyen Minh Student A","assessment":{"score":3,"feedback":"Develop clearer outreach examples.","submittedAt":"2026-11-06T00:00:00+07:00"}},{"applicationId":"A03","decision":"Fail","publishedAt":"2026-11-06T00:00:00+07:00","positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","applicantName":"Nguyen Minh Student A","assessment":null}]}
```

## GET /api/notifications

Read the notifications after publication.

Request

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"notifications":[{"applicationId":"A01","result":"Pass","id":"N-A01","positionTitle":"Content","publishedAt":"2026-11-06T00:00:00+07:00"},{"applicationId":"A02","result":"Fail","id":"N-A02","positionTitle":"Communications","publishedAt":"2026-11-06T00:00:00+07:00"},{"applicationId":"A03","result":"Fail","id":"N-A03","positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","publishedAt":"2026-11-06T00:00:00+07:00"}]}
```

## Changes

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-11-26 — Included screening-rejected applications in the C11 final outcome flow.
