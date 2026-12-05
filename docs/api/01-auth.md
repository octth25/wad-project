# Authentication

Tokens in examples are illustrative. Clients treat the returned value as opaque and send it on each protected call. PA4 Express issues an HS256 JWT with a 24-hour lifetime, verifying signature, algorithm, expiry and the user's current role on protected requests. Missing or invalid credentials for a protected call return `401 UNAUTHENTICATED`. A valid token without the required role returns `403 FORBIDDEN`. Login with an unknown email or wrong password returns the same `401 INVALID_CREDENTIALS` response. Missing, malformed or out-of-range fields return `400 VALIDATION_ERROR`. The password is matched exactly and the email is trimmed and matched case-insensitively.

## POST /api/auth/login

Sign in as Executive. Body requires email (string, 1–254 characters after trimming) and password (string, 1–128 characters). Returns a bearer token and a User. This route remains available in PA3 mock error mode. Example alias: exec.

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

Sign in as Applicant. Example alias: studentA.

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

Sign in as Interviewer. Example alias: int-content.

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

Sign in as Interviewer. Example alias: int-comms.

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

The PA4 standard and first-run seeds also provide `studentB` (`U-STUDENT-B`, `student-b@example.test`, Applicant) with the same fictional demo password.

## Changes

- 2026-12-01 — Defined PA4 JWT issuance, credential and token errors, role enforcement and Student B's seed account. Preserved the token and user response fields.
- 2026-11-27 — Updated sign-in examples to match the current demo accounts used by both feature branches.

- 2026-11-26 — Initial PA#3 contract for team review.
- 2026-11-26 — Aligned executable examples with the supplied course checker, including full response fields and canonical endpoint paths.
