# Final PA#3 walkthrough and verification

Reviewed on November 28, 2026, using the code from `4644c36` on `pa3`. The browser run used headless Chrome and the Vite preview build. The test harness used isolated local ports and kept one `MOCK_SCENARIO=first-run`, `MOCK_MODE=normal` process alive from the first page through result publication. The course checker used a separate, fresh mock with the default `seeded` scenario.

## Integrated walkthrough

| Steps | Observed result |
|---|---|
| C1–C3 | The public campaign was absent before publication. Executive sign-in returned to the protected editor. The private preview was available after saving and the public page showed the campaign after the first publication. |
| C4 | The Executive saved Content and Communications assignments for different Interviewers, both with morning availability. The setup saved R201 and R202, November 5 and 20-minute slots. |
| C5–C7 | Visitor Apply returned to the Content form after Applicant sign-in. The two PDF submissions created A01 and A02. Both appeared separately in the Applicant's list. The Executive shortlisted each separately and reached the scheduler from Review. |
| C8–C9 | The scheduler generated and saved a draft. Moving A02 to A01's time in a different room produced two conflicts with the shared applicant as the reason. The Executive removed and reassigned A02, saved and confirmed. |
| C10 | Each Interviewer signed in, saw only the assigned interview, and submitted an assessment after the demo clock advanced. The assigned PDF downloaded correctly and the Executive-only note was absent. |
| C11 | The Executive saved and published A01 as Pass and A02 as Fail, one at a time. The Applicant saw independent notifications and the corresponding application outcomes. |

The [browser evidence](final-first-run.json) records 19 directly opened route examples, including not-found, and 114 browser API responses. All four demo credentials in `FRONTEND.md` matched the fixture and successfully signed in.

## Repeatable checks

| Check | Result |
|---|---|
| `npm.cmd --prefix client test` | 23/23 passed |
| `npm.cmd --prefix client run build` | Vite build passed |
| `node --test mock/tests/server.test.mjs` | 3/3 scenarios passed |
| `node tools/contract-check.mjs --base http://localhost:3001` | 49/49 examples, 30/30 endpoints, 0 failures on fresh seeded normal. The recorded run used an isolated port. Three informational notes identify PDF or CSV response bodies. [Original checker JSON](final-contract-normal.json) |
