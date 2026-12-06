# Executive screening

Screening and internal notes affect a single application. Shortlisting is eligibility for scheduling. It is separate from the final result. The shared 401 and 403 rules apply.

## PA4 example setup

On a fresh standard Open seed, A01 and A02 belong to Student A and A03 belongs to Student B. The executable preparation below creates Student A's Events application A04. Run `node tools/contract-check.mjs --base http://localhost:3001 --only 05-screening.md` against the fresh seed.

When manually replaying after [Applications](04-applications.md), skip this preparation if A04 already exists. The stock checker executes every pair in an aggregate run, so replaying this successful submission immediately after resource 04 returns `409 APPLICATION_ALREADY_EXISTS` there.

### Setup: POST /api/applications

Request

```http
POST /api/applications
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"positionId":"events","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","base64":"JVBERi0xLjQKMSAwIG9iago8PCAvVHlwZSAvQ2F0YWxvZyAvUGFnZXMgMiAwIFIgPj4KZW5kb2JqCjIgMCBvYmoKPDwgL1R5cGUgL1BhZ2VzIC9LaWRzIFszIDAgUl0gL0NvdW50IDEgPj4KZW5kb2JqCjMgMCBvYmoKPDwgL1R5cGUgL1BhZ2UgL1BhcmVudCAyIDAgUiAvTWVkaWFCb3ggWzAgMCAzMDAgMTAwXSAvUmVzb3VyY2VzIDw8IC9Gb250IDw8IC9GMSA1IDAgUiA+PiA+PiAvQ29udGVudHMgNCAwIFIgPj4KZW5kb2JqCjQgMCBvYmoKPDwgL0xlbmd0aCA1NiA+PgpzdHJlYW0KQlQgL0YxIDEyIFRmIDI0IDYwIFRkIChDbHViRmxvdyBmaWN0aW9uYWwgZGVtbyBDVikgVGogRVQKZW5kc3RyZWFtCmVuZG9iago1IDAgb2JqCjw8IC9UeXBlIC9Gb250IC9TdWJ0eXBlIC9UeXBlMSAvQmFzZUZvbnQgL0hlbHZldGljYSA+PgplbmRvYmoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDA5IDAwMDAwIG4gCjAwMDAwMDAwNTggMDAwMDAgbiAKMDAwMDAwMDExNSAwMDAwMCBuIAowMDAwMDAwMjQxIDAwMDAwIG4gCjAwMDAwMDAzNDcgMDAwMDAgbiAKdHJhaWxlcgo8PCAvU2l6ZSA2IC9Sb290IDEgMCBSID4+CnN0YXJ0eHJlZgo0MTcKJSVFT0YK"}}
```

Response

```http
HTTP/1.1 201 Created
Content-Type: application/json

{"application":{"id":"A04","positionId":"events","screeningStatus":"Pending","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","submittedAt":"2026-10-16T10:00:00+07:00","motivation":"I would like to help organize campus events.","availabilityIds":["morning"]},"existing":false}
```

The confirmed fixture in server/db/demo-data.mjs gives A01 the initial internal note "Executive only: review Student A's writing sample." and A03 the motivation "I want to contribute interviews to the SAB newsletter.". A03 uses Student B's Content application, the submission time shown below, morning availability and the demo PDF.

## GET /api/screening?status=Pending&sort=id-asc&page=1&pageSize=20

Return `{applications,stats,total,page,pageSize}`. Optional `q` searches ID, name and position title (max 120 chars, case-insensitive); optional `status` is Pending, Shortlisted or Rejected. `sort` is id-asc, submitted-asc, submitted-desc, name-asc or name-desc (default submitted-desc). Positive integer page defaults to 1 and pageSize to 20 (max 100). Total counts matching records before paging. Stats contains applications, unique applicants, pending, shortlisted and rejected across the campaign. Invalid query returns 400.

Request

```http
GET /api/screening?status=Pending&sort=id-asc&page=1&pageSize=20
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"A01","positionId":"content","screeningStatus":"Pending","positionTitle":"Content","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":"Executive only: review Student A's writing sample."},{"id":"A02","positionId":"communications","screeningStatus":"Pending","positionTitle":"Communications","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:20:00+07:00","motivation":"I want to coordinate outreach for SAB.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""},{"id":"A03","positionId":"content","screeningStatus":"Pending","positionTitle":"Content","student":{"name":"Nguyen Minh Student B","studentId":"DEMO-002","email":"student-b@example.test"},"submittedAt":"2026-10-15T09:40:00+07:00","motivation":"I want to contribute interviews to the SAB newsletter.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""},{"id":"A04","positionId":"events","screeningStatus":"Pending","positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-16T10:00:00+07:00","motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""}],"stats":{"applications":4,"applicants":2,"pending":4,"shortlisted":0,"rejected":0},"total":4,"page":1,"pageSize":20}
```

## PATCH /api/screening/A01

Apply `decision` (Shortlisted or Rejected), `internalNote` (string, up to 2000 chars, empty allowed), or both. Returns `{application}`, 400 on invalid or missing changes, 404 APPLICATION_NOT_FOUND, or 409 SCHEDULE_LOCKED. A decision change invalidates the saved draft state.

Request

```http
PATCH /api/screening/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Shortlisted","internalNote":"Strong writing sample."}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","positionId":"content","screeningStatus":"Shortlisted","internalNote":"Strong writing sample.","positionTitle":"Content","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null}}
```

## PATCH /api/screening/A02

Shortlist the second distinct application.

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

## PATCH /api/screening/A03

Reject Student B’s Content application. Rejected applications never enter the schedule.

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

## PATCH /api/screening/A04

Reject Student A’s new Events application. After the four screening updates above, none are Pending. A01 and A02 are Shortlisted, and A03 and A04 are Rejected.

Request

```http
PATCH /api/screening/A04
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Rejected"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A04","positionId":"events","screeningStatus":"Rejected","positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-16T10:00:00+07:00","motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"internalNote":""}}
```

## GET /api/screening/export?sort=id-asc

Download CSV for all records matching the same search, status and sort query, across all pages. Columns are Application ID, Applicant, Position, Submitted At and Screening Status. Excludes CV and notes. Invalid query returns 400.

Request

```http
GET /api/screening/export?sort=id-asc
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: text/csv; charset=utf-8
```

## Changes

- 2026-12-05 — Make the A04 preparation executable for standalone fresh-seed replay.
- 2026-12-04 — Clarify the standalone A04 preflight and the checker invocation without adding a second aggregate submission.
- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
- 2026-12-01 — Drafted PA#4 screening examples for seeded A03 and newly submitted A04, including the setup request, totals and separate screening decisions.
- 2026-12-01 — Aligned the initial A01 Executive note and every A03 motivation example with the confirmed PA4 demo manifest, preserving later note edits.
