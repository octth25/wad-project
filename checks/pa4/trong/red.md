# Original failing checks — Trọng (`24127311`, PA#4 Gate B)

Run on **2026-12-02** on branch `Trọng` from the Gate A contract checkpoint `491acdb` (`491acdb70e24819a87d79ef59ab1faed241eda38`, `docs(pa4): update setup, schedule, and assessment contracts for standalone replay`) with the three new HTTP test files (`server/test/interview-setup.test.mjs`, `server/test/scheduling.test.mjs`, `server/test/assessments.test.mjs`) before any `server/src/` or `server/db/` implementation changes.

- **Environment:** Windows, Node.js `v24.21.0`, local PostgreSQL 17 via `server/.env` (isolated per-test generated schemas and temp upload directories via `withHttpApp`).
- **Command:** `npm.cmd --prefix server test`
- **Exit code:** `1`
- **Counts:** `tests 34`, `pass 21`, `fail 13`, `cancelled 0`, `skipped 0`, `todo 0` (`duration_ms 6649.61`)

## Summary by suite

| Suite | Status | Observed result |
|---|---|---|
| Existing suites (`auth`, `campaigns`, `platform`, `applications`, `screening`) | **PASS (21/21 test nodes)** | All 19 existing top-level tests (plus 2 subtests in `R3 duplicate Content`: `Open`, `Closed`) by Phúc and Trung remain green. |
| `server/test/interview-setup.test.mjs` | **FAIL (3/3)** | Zero syntax/import/DB setup errors; all 3 tests authenticated cleanly and failed on `AssertionError` (`404 !== 200`) because `/api/interview-setup` is not implemented yet. |
| `server/test/scheduling.test.mjs` | **FAIL (5/5 top-level + 2/2 subtests = 7 nodes)** | Zero syntax/import/DB setup errors; all tests authenticated (and ran `PATCH /api/screening/:id` where applicable) and failed on `AssertionError` (`404 !== 200` or `404 !== 409`) because `/api/schedule*` routes are not implemented yet. |
| `server/test/assessments.test.mjs` | **FAIL (3/3)** | Zero syntax/import/DB setup errors; all 3 tests authenticated cleanly and failed on `AssertionError` (`404 !== 200`) because `/api/interviews*` routes are not implemented yet. |

## Observed failing assertions

| File | ID-first test name | Failing HTTP target & observed assertion |
|---|---|---|
| `server/test/interview-setup.test.mjs` | `R5 interview setup persists window, duration, qualifications, and rooms and syncs interview date` | `GET /api/interview-setup` → `404 ROUTE_NOT_FOUND` (`AssertionError: 404 !== 200` at line 61) |
| `server/test/interview-setup.test.mjs` | `S1 interview setup rejects malformed and injection payloads without 500 or schema mutation` | `GET /api/interview-setup` → `404` (`AssertionError: 404 !== 200` at line 197) |
| `server/test/interview-setup.test.mjs` | `S4 only Executive can read or edit interview setup` | `GET /api/interview-setup` → `404` (`AssertionError: 404 !== 200` at line 242) |
| `server/test/scheduling.test.mjs` | `R5 schedule uses only eligible feasible assignments and reports distinct Unassigned reasons` | `GET /api/schedule` → `404 ROUTE_NOT_FOUND` (`AssertionError: 404 !== 200` at line 74) |
| `server/test/scheduling.test.mjs` | `R6 edits mark both overlapping applications Conflict and half-open adjacency clears conflict` | `POST /api/schedule/generate` → `404 ROUTE_NOT_FOUND` (`AssertionError: 404 !== 200` at line 248) |
| `server/test/scheduling.test.mjs` | `R7 confirm blocks invalid state and locks mutations across all domains` | `POST /api/schedule/confirm` (while `Open`) → `404 ROUTE_NOT_FOUND` (`AssertionError: 404 !== 409` at line 375) |
| `server/test/scheduling.test.mjs` | `R7 concurrent screening or schedule edit racing confirm never commits an invalid confirmed schedule` (`screening change racing confirm`, `conflicting assignment edit racing confirm`) | `POST /api/schedule/generate` during `prepareClosedSavedDraft` → `404` (`AssertionError: 404 !== 200` at line 56) |
| `server/test/scheduling.test.mjs` | `S1 and S4 schedule endpoints reject injection/malformed inputs and enforce Executive-only access` | `GET /api/schedule` → `404` (`AssertionError: 404 !== 200` at line 588) |
| `server/test/assessments.test.mjs` | `R8 assigned interviewer assesses a confirmed completed interview once and rejects wrong, early, or duplicate submissions` | `GET /api/interviews/mine` → `404 ROUTE_NOT_FOUND` (`AssertionError: 404 !== 200` at line 67) |
| `server/test/assessments.test.mjs` | `S4 interviewer endpoints enforce assignment scope and never leak A01 internal note` | `GET /api/interviews/mine` → `404` (`AssertionError: 404 !== 200` at line 222) |
| `server/test/assessments.test.mjs` | `S1 assessment route rejects injection payloads and malformed paths safely` | `GET /api/interviews/mine` → `404` (`AssertionError: 404 !== 200` at line 299) |
