# Authentication

Tokens in examples are local fixture values. Clients treat the returned value as opaque and send it on each protected call.

## POST /api/auth/login

Sign in as Executive. Body requires email (string, 1–254 characters, case-insensitive) and password (string, 1–128 characters). Returns a mock bearer token and a User. Unknown credentials return 401. This route remains available in error mode. Example alias: exec.

Request

```http
POST /api/auth/login
Content-Type: application/json

{"email":"executive@example.test","password":"wad-hcmus2026"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"clubflow-demo-U-EXEC","user":{"id":"U-EXEC","name":"Nguyễn Minh Anh","role":"Executive","email":"executive@example.test"}}
```

## POST /api/auth/login

Sign in as Applicant. Body requires email (string, 1–254 characters, case-insensitive) and password (string, 1–128 characters). Returns a mock bearer token and a User. Unknown credentials return 401. This route remains available in error mode. Example alias: studentA.

Request

```http
POST /api/auth/login
Content-Type: application/json

{"email":"student-a@example.test","password":"wad-hcmus2026"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"clubflow-demo-U-STUDENT-A","user":{"id":"U-STUDENT-A","name":"Nguyen Minh Student A","role":"Applicant","email":"student-a@example.test"}}
```

## POST /api/auth/login

Sign in as Interviewer. Body requires email (string, 1–254 characters, case-insensitive) and password (string, 1–128 characters). Returns a mock bearer token and a User. Unknown credentials return 401. This route remains available in error mode. Example alias: int-content.

Request

```http
POST /api/auth/login
Content-Type: application/json

{"email":"interviewer-content@example.test","password":"wad-hcmus2026"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"clubflow-demo-U-CONTENT","user":{"id":"U-CONTENT","name":"Trần Bảo Ngọc","role":"Interviewer","email":"interviewer-content@example.test"}}
```

## POST /api/auth/login

Sign in as Interviewer. Body requires email (string, 1–254 characters, case-insensitive) and password (string, 1–128 characters). Returns a mock bearer token and a User. Unknown credentials return 401. This route remains available in error mode. Example alias: int-comms.

Request

```http
POST /api/auth/login
Content-Type: application/json

{"email":"interviewer-comms@example.test","password":"wad-hcmus2026"}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"clubflow-demo-U-COMMS","user":{"id":"U-COMMS","name":"Phạm Đức Tùng","role":"Interviewer","email":"interviewer-comms@example.test"}}
```

## GET /api/auth/me

Return the current User as `{user}`. The shared 401 rule applies.

Request

```http
GET /api/auth/me
Authorization: Bearer {{token:exec}}
```

Response

```http
HTTP/1.1 200 OK
Content-Type: application/json

{"user":{"id":"U-EXEC","name":"Nguyễn Minh Anh","role":"Executive","email":"executive@example.test"}}
```

## Changes

- 2026-11-27 — Updated sign-in examples to match the current demo accounts used by both feature branches.

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
