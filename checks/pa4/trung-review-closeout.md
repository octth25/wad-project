# PA4 review closeout — Hoàng Quang Trung

Verified on December 4, 2026 at `06a5c97` after PR #42 merged. The local runtime was Windows, Node 24.22.1 and PostgreSQL 17. The checks used isolated database schemas and fictional PDFs.

## Application, screening, CV and result checks

Run from the repository root with `TEST_DATABASE_URL` set to a dedicated local test database.

```sh
node --test --test-reporter=tap --test-concurrency=2 server/test/applications.test.mjs server/test/screening.test.mjs server/test/results.test.mjs server/test/uploads.test.mjs
```

**48 passed, 0 failed, exit 0.**

| Area | Observed behavior and executable coverage |
|---|---|
| R2 and R3 | The applications tests cover the PDF, motivation and availability boundaries, rejected submissions without writes, independent positions, and duplicate retrieval before and after closing. Missing, numeric and blank position IDs return 400 with `error.fields.positionId`. An unknown position ID returns 404. |
| R4 and screening reads | The screening tests verify A01 changes leave A02 and its note unchanged. Both read routes enforce Executive access. List and export share validation for search, status and supported sorts. Request search is applied as literal text after the campaign-scoped database read. CSV omits internal notes and private CV data. |
| R8 and S4 | The result tests verify field validation on a known application before eligibility, role checks, private drafts, separate publication, concurrency and retry with one notification, rejected A03, and note omission for Applicant list/detail. The CV tests verify owner and confirmed assigned-interviewer access and denial to the other roles and records. |
| S5 | The applications tests verify decoded size and signature rejection, separate generated UUID storage, public basename normalization and byte-identical authorized download. The harmless `portfolio/resume.txt` filename case uploads real fictional PDF bytes with the declared PDF media type. It returns 201 and an authorized download returns 200 `application/pdf`. |

## Original checker replay

Each standalone file ran against a newly seeded standard profile in its own schema and Express process. The original course checker was used in default comparison mode. Use `node tools/contract-check.mjs --base http://localhost:3001 --only <file.md>` after preparing the corresponding state through the API.

| File | State prepared before checker | Result |
|---|---|---|
| `01-auth.md` | Standard seed | 5/5 |
| `02-campaigns.md` | Standard seed | 6/6 |
| `03-interview-setup.md` | Standard seed | 2/2 |
| `04-applications.md` | Standard seed | 6/6 |
| `05-screening.md` | Student A submits Events and creates A04 | 6/6 |
| `06-schedules.md` | Shortlist A01/A02 and reject A03 | 10/10 |
| `07-assessments.md` | Screen A01–A03, save valid assignments, close applications and confirm A01/A02 | 5/5 |
| `08-results.md` | Configure, screen and confirm, advance to PostInterview, submit both assessments. Verify no saved decisions or notifications before replay. | 10/10 |
| Aggregate | A separate standard seed, using the checker without `--only` | 50/50 |

Each checker process exited 0. Aggregate uses the state established by the earlier resource examples. Standalone runs use the preparation steps documented in [screening](../../docs/api/05-screening.md#pa4-example-setup), [schedules](../../docs/api/06-schedules.md#standalone-replay-on-a-fresh-pa4-seed), [assessments](../../docs/api/07-assessments.md#standalone-replay-on-a-fresh-pa4-seed) and [results](../../docs/api/08-results.md#standalone-replay-on-a-fresh-pa4-seed).

## Chromium

The React production build succeeded. Headless Chromium 158.0.8127.89 finished C1–C11 via the Vite preview proxy and Express from a single first-run seed. Two real application submissions, Applicant and assigned Interviewer CV reads, overlap handling and the 409 blocker IDs, assessment submissions, and separate result notifications all passed. An Express restart without reseeding preserved confirmed interviews, results and PDF bytes. No uncaught page errors occurred. This was a local checkout run.

## Handoff for the shared backend hand-in

- Use the current [S5 HTTP regression](../../server/test/applications.test.mjs) for the filename change in PR #42. The safe fixture described above exercises the public metadata and stored bytes independently.
- Phúc's existing [December 4 evidence](phuc/2026-12-04/review.md) captures the older behavior. The current [BACKEND upload section](../../BACKEND.md#uploads) and [backend replay](phuc/replay-backend.mjs) still describe or assert the prior filename refusal. Phúc owns updating those two shared files and recording a fresh replay.
- This verification is available to Trọng for the PA4 self-assessment and ZIP rehearsal. The extracted final ZIP and constrained Node 22 marking environment were outside this run.
