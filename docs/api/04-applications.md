# Applications

Application has `id`, `positionId`, `positionTitle`, `student:{name,studentId,email}`, `submittedAt`, `motivation`, `availabilityIds`, `cv:{name,mediaType,size}`, `screeningStatus` (Pending, Shortlisted or Rejected), and nullable `interview` and `result`. Interview projection has `date,startsAt,endsAt,roomId,roomName` only when confirmed. Result is the published Pass or Fail string only. Executives additionally receive `internalNote`. Application ID identifies one position for one student in the campaign.

## GET /api/application-options

Return `{campaignId,date,windows}` for the published campaign and current interview date. Returns 404 CAMPAIGN_NOT_PUBLISHED if unpublished.

Request

```http
GET /api/application-options
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"campaignId":"sab-2026","date":"2026-11-05","windows":[{"id":"morning","startsAt":"09:00","endsAt":"11:00"},{"id":"afternoon","startsAt":"13:00","endsAt":"15:00"}]}
```

## POST /api/applications

Submit a new application while the campaign is Open. Requires known positionId, student.name (1–120 chars), student.studentId (1–30 chars), student.email (must match signed-in account), motivation (1–300 words), at least one distinct known availability window ID, and cv.name (PDF filename, max 120 chars), cv.mediaType (application/pdf), and cv.base64 (canonical base64 PDF bytes, max 5 MiB decoded). Returns `{application,existing}`. A repeat for an existing position returns 200 with the existing record before validating the other fields. Missing position is 404 POSITION_NOT_FOUND. Closed or upcoming campaign returns 409 APPLICATIONS_NOT_OPEN for new submissions, and invalid fields return 400.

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

{"application":{"id":"A03","positionId":"events","screeningStatus":"Pending","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null,"positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","submittedAt":"2026-10-16T10:00:00+07:00","motivation":"I would like to help organize campus events.","availabilityIds":["morning"]},"existing":false}
```

## POST /api/applications

Duplicate example. The original application remains unchanged.

Request

```http
POST /api/applications
Authorization: Bearer {{token:studentA}}
Content-Type: application/json

{"positionId":"content"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","positionId":"content","screeningStatus":"Pending","positionTitle":"Content","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null},"existing":true}
```

## GET /api/applications/mine

Return `{applications}` with one record per position owned by this account, ordered by ID. Omit unpublished results, draft assignments and internal notes.

Request

```http
GET /api/applications/mine
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"applications":[{"id":"A01","positionId":"content","screeningStatus":"Pending","positionTitle":"Content","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null},{"id":"A02","positionId":"communications","screeningStatus":"Pending","positionTitle":"Communications","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-15T09:20:00+07:00","motivation":"I want to coordinate outreach for SAB.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null},{"id":"A03","positionId":"events","screeningStatus":"Pending","positionTitle":"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"submittedAt":"2026-10-16T10:00:00+07:00","motivation":"I would like to help organize campus events.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600},"interview":null,"result":null}]}
```

## GET /api/applications/A01

Read `{application}` by ID. Executive or owner only. Returns 404 APPLICATION_NOT_FOUND for missing ID and 403 FORBIDDEN for wrong owner.

Request

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"application":{"id":"A01","positionId":"content","screeningStatus":"Pending","student":{"name":"Nguyen Minh Student A","studentId":"DEMO-001","email":"student-a@example.test"},"interview":null,"result":null,"positionTitle":"Content","submittedAt":"2026-10-15T09:00:00+07:00","motivation":"I want to write stories about student activities.","availabilityIds":["morning"],"cv":{"name":"demo-cv.pdf","mediaType":"application/pdf","size":600}}}
```

## GET /api/applications/A01/cv

Download the fictional PDF. Executive, owning Applicant, or the Interviewer assigned to this application in the confirmed schedule. Returns 404 APPLICATION_NOT_FOUND or 403 FORBIDDEN. Response also includes Content-Disposition with a safe filename.

Request

```http
GET /api/applications/A01/cv
Authorization: Bearer {{token:studentA}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/pdf
```

## Changes

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
