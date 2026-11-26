# Executive screening

Screening and internal notes affect a single application. Shortlisting is eligibility for scheduling. It is separate from the final result. The shared 401 and 403 rules apply.

## GET /api/screening?status=Pending&sort=id-asc&page=1&pageSize=20

Return `{applications,stats,total,page,pageSize}`. Optional `q` searches ID, name and position title (max 120 chars, case-insensitive); optional `status` is Pending, Shortlisted or Rejected. `sort` is id-asc, submitted-asc, submitted-desc, name-asc or name-desc (default submitted-desc). Positive integer page defaults to 1 and pageSize to 20 (max 100). Total counts matching records before paging. Stats contains applications, unique applicants, pending, shortlisted and rejected across the campaign. Invalid query returns 400.

Request

```http
GET /api/screening?status=Pending&sort=id-asc&page=1&pageSize=20 HTTP/1.1
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"applications":[{"id":"A01","positionId":"content","screeningStatus":"Pending"},{"id":"A02","positionId":"communications","screeningStatus":"Pending"},{"id":"A03","positionId":"events","screeningStatus":"Pending"}],"stats":{"applications":3,"applicants":1,"pending":3,"shortlisted":0,"rejected":0},"total":3,"page":1,"pageSize":20}
```

## PATCH /api/screening/A01

Apply `decision` (Shortlisted or Rejected), `internalNote` (string, up to 2000 chars, empty allowed), or both. Returns `{application}`, 400 on invalid or missing changes, 404 APPLICATION_NOT_FOUND, or 409 SCHEDULE_LOCKED. A decision change invalidates the saved draft state.

Request

```http
PATCH /api/screening/A01 HTTP/1.1
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Shortlisted","internalNote":"Strong writing sample."}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"application":{"id":"A01","positionId":"content","screeningStatus":"Shortlisted","internalNote":"Strong writing sample."}}
```

## PATCH /api/screening/A02

Shortlist the second distinct application.

Request

```http
PATCH /api/screening/A02 HTTP/1.1
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Shortlisted"}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"application":{"id":"A02","positionId":"communications","screeningStatus":"Shortlisted"}}
```

## PATCH /api/screening/A03

Review the remaining application. Rejected applications never enter the schedule.

Request

```http
PATCH /api/screening/A03 HTTP/1.1
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Rejected"}
```

Response

```http
HTTP/1.1 200
Content-Type: application/json

{"application":{"id":"A03","positionId":"events","screeningStatus":"Rejected"}}
```

## GET /api/screening/export?sort=id-asc

Download CSV for all records matching the same search, status and sort query, across all pages. Columns are Application ID, Applicant, Position, Submitted At and Screening Status. Excludes CV and notes. Invalid query returns 400.

Request

```http
GET /api/screening/export?sort=id-asc HTTP/1.1
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200
Content-Type: text/csv; charset=utf-8
```

## Changes

- 2026-11-26 — Initial PA#3 contract for team review.
