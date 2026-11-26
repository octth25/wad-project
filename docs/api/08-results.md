# Final results and notifications

Executive result rows have `applicationId,positionTitle,applicantName,assessment,decision,publishedAt` for each confirmed interview, with decision and publishedAt null initially. Assessment is null or contains score, feedback and submittedAt. Applicant notifications contain `id,applicationId,positionTitle,result,publishedAt` and are visible only to the owner.

## GET /api/results

Return `{results}` for confirmed interviews, or an empty array before confirmation.

Request

```http
GET /api/results HTTP/1.1
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"results":[{"applicationId":"A01","decision":null,"publishedAt":null},{"applicationId":"A02","decision":null,"publishedAt":null}]}
```

## PUT /api/results/A01

Record or revise an unpublished decision (body `decision: Pass | Fail`) for an assessed confirmed application. Returns `{result}`, 400 for invalid fields, 404 INTERVIEW_NOT_FOUND when there is no confirmed row, 409 ASSESSMENT_REQUIRED or RESULT_PUBLISHED.

Request

```http
PUT /api/results/A01 HTTP/1.1
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Pass"}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"result":{"applicationId":"A01","decision":"Pass","publishedAt":null}}
```

## PUT /api/results/A02

Record the second outcome independently.

Request

```http
PUT /api/results/A02 HTTP/1.1
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Fail"}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"result":{"applicationId":"A02","decision":"Fail","publishedAt":null}}
```

## GET /api/notifications

Return `{notifications}`, newest first. Draft results do not generate notifications.

Request

```http
GET /api/notifications HTTP/1.1
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"notifications":[]}
```

## POST /api/results/publish

Publish all currently drafted unpublished results atomically. No body. Returns `{results}` for newly published rows or 409 NO_RESULTS_TO_PUBLISH. Each published row creates one in-app notification for that application's owner.

Request

```http
POST /api/results/publish HTTP/1.1
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"results":[{"applicationId":"A01","decision":"Pass"},{"applicationId":"A02","decision":"Fail"}]}
```

## GET /api/notifications

Read the notifications after publication.

Request

```http
GET /api/notifications HTTP/1.1
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"notifications":[{"applicationId":"A01","result":"Pass"},{"applicationId":"A02","result":"Fail"}]}
```

## Changes

- 2026-11-26 — Initial PA#3 contract for team review.
