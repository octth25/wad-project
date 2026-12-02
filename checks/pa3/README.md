# PA#3 gate evidence

## Contract examples

On November 26, 2026, Codex ran the original course checker against a freshly started normal mock on localhost:3001 with Node.js v24.21.0. The executable contract is in the commits through `017cf81`.

```powershell
node tools/contract-check.mjs --base http://localhost:3001 --json checks/pa3/contract-normal.json
```

Result: 46/46 examples passed, 30/30 table endpoints covered, zero FAIL lines and exit code 0. Three notes report response bodies omitted from the examples for the PDF and two CSV downloads. The HTTP suite separately checked download types and contents. The JSON examples produced no value-difference notes.

- [Checker transcript](contract-normal.txt)
- [Machine-readable results](contract-normal.json)
- [Fresh normal mock request log](mock-normal.txt)

## Mock integration

```powershell
node --test mock/tests/server.test.mjs
```

Result: two integration scenarios passed, zero failures, exit code 0. The scenarios cover form validation, role and assignment restrictions, API lifecycle across one normal mock session, duplicate submission, adjacent and overlapping assignments, confirmation guards, PDF and CSV downloads, outcomes and notifications, all four modes and restart-safe tokens. See [test transcript](mock-integration.txt).

Node syntax checks passed for the mock modules and tests. The bundled pypdf reader parsed the one-page fictional CV using strict reading and extracted the fixture text.

## Completed follow-up checks

All post-gate deliverables are complete: the React client (`C1–C11`), integrated Chromium walkthroughs, three viewport widths (`360px`, `768px`, `1280px`), rendered HTML Nu validation, accessibility checks, team cross-reviews, final sign-off, and extracted-ZIP verification. See [FRONTEND.md](../../FRONTEND.md#verification) and [SELF_ASSESSMENT_REPORT.md](../../SELF_ASSESSMENT_REPORT.md) for the full evidence links.
