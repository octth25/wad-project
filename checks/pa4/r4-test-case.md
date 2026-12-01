# PA4 R4 HTTP test case

Draft for `server/test/screening.test.mjs`.

## R4 updating A01 leaves A02 and its note unchanged

Start the Express API with a fresh PA4 seed in an isolated database and an unlocked schedule. A01 (Content) and A02 (Communications) both belong to Student A and start as Pending. Sign in as Executive using the [auth contract](../../docs/api/01-auth.md). Use the Executive Bearer token for every request below.

| Step | Request | Assertions |
| --- | --- | --- |
| 1 | `PATCH /api/screening/A02` with `{"internalNote":"A02 note before R4 check."}` | `200`. The returned application is A02, remains Pending and has the exact test note. |
| 2 | `GET /api/applications/A01`, then `GET /api/applications/A02` | Both return `200`. Save both complete `application` objects as `beforeA01` and `beforeA02`. Confirm the IDs, distinct positions, same applicant email, both Pending statuses, and the A02 test note. Confirm A01's current note differs from the note in step 3. |
| 3 | `PATCH /api/screening/A01` with `{"decision":"Shortlisted","internalNote":"R4: shortlist A01 after CV review."}` | `200`. The returned application is A01, its `screeningStatus` is `Shortlisted`, and its `internalNote` matches the request. |
| 4 | `GET /api/applications/A01`, then `GET /api/applications/A02` | Both return `200`. Deep-compare A01 with `beforeA01` after replacing only its `screeningStatus` and `internalNote` with the values from step 3. Deep-compare A02 with `beforeA02` in full. A02 must still be Pending and retain its own test note. |

References: [screening update](../../docs/api/05-screening.md#patch-apiscreeninga01) and [application detail](../../docs/api/04-applications.md#get-apiapplicationsa01). Execution awaits the shared Express HTTP test harness. No runtime result has been recorded.
