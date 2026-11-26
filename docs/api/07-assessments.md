# Assigned interviews and assessments

Interview contains `id` equal to applicationId, `applicationId,positionId,positionTitle,applicantName,date,startsAt,endsAt,roomId,roomName,cv,assessment`. CV contains `name,mediaType,size`; assessment is null or `{score,feedback,submittedAt}`. Internal notes are omitted.

## GET /api/interviews/mine

Return `{interviews}` of only this interviewer's confirmed assignments, ordered by start time, or an empty list before confirmation.

Request

```http
GET /api/interviews/mine HTTP/1.1
Authorization: Bearer {{token:int-content}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"interviews":[{"id":"A01","startsAt":"09:00","endsAt":"09:20","assessment":null}]}
```

## GET /api/interviews/A01

Return `{interview}` for an assigned confirmed interview. Returns 404 INTERVIEW_NOT_FOUND if no confirmed row exists, 403 FORBIDDEN if another interviewer is assigned.

Request

```http
GET /api/interviews/A01 HTTP/1.1
Authorization: Bearer {{token:int-content}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"interview":{"id":"A01","roomId":"R201"}}
```

## POST /api/demo/advance

Advance the confirmed flow past the interview date. See [Schedules](06-schedules.md).

Request

```http
POST /api/demo/advance HTTP/1.1
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"phase":"PostInterview","now":"2026-11-06T00:00:00+07:00","canAdvance":false}
```

## POST /api/interviews/A01/assessment

Submit one assessment for the assigned interview. Body requires integer score 1–5 and feedback string 1–2000 chars. Returns `{interview}`, 400 for invalid fields, 404 or 403 as above, and 409 INTERVIEW_NOT_FINISHED or ASSESSMENT_EXISTS.

Request

```http
POST /api/interviews/A01/assessment HTTP/1.1
Authorization: Bearer {{token:int-content}}
Content-Type: application/json

{"score":5,"feedback":"Strong preparation."}
```

Response

```http
HTTP/1.1 201
Content-Type: application/json

{"interview":{"id":"A01","assessment":{"score":5,"feedback":"Strong preparation."}}}
```

## POST /api/interviews/A02/assessment

Assess the second interview using its assigned interviewer.

Request

```http
POST /api/interviews/A02/assessment HTTP/1.1
Authorization: Bearer {{token:int-comms}}
Content-Type: application/json

{"score":3,"feedback":"Develop clearer outreach examples."}
```

Response

```http
HTTP/1.1 201
Content-Type: application/json

{"interview":{"id":"A02","assessment":{"score":3}}}
```

## Changes

- 2026-11-26 — Initial PA#3 contract for team review.
