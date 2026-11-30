# Assigned interviews and assessments

Interview contains `id` equal to applicationId, `applicationId,positionId,positionTitle,applicantName,date,startsAt,endsAt,roomId,roomName,cv,assessment`. CV contains `name,mediaType,size`; assessment is null or `{score,feedback,submittedAt}`. Internal notes are omitted.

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

Submit one assessment for the assigned interview. Body requires integer score 1–5 and feedback string 1–2000 chars. Returns `{interview}`, 400 for invalid fields, 404 or 403 as above, and 409 INTERVIEW_NOT_FINISHED or ASSESSMENT_EXISTS.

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

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
