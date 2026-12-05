# Phúc PA4 review packet for Trọng

Verified on December 1, 2026, Vietnam time. Local branch `codex/pa4-phuc` starts at `ff91dcd372ec91d27ada1f9b9540170a733fe514`. The retained test checkpoint is `dd31c85`. The branch uses the configured Git email and the author's name from the previous Phúc commit, supplied per commit because `user.name` was unset.

| Checkpoint | Revision |
|---|---|
| Platform and HTTP harness | `1ef75f0` |
| API contract and shared interfaces | `d5dc566` |
| Original failing HTTP and client session assertions | `dd31c85` |
| Auth and hashed user seed | `37cb1cd` |
| Persistent campaign, clock, fixture manifest and lock | `9beb433` |
| Client 401 recovery, relative proxy and C3 refresh | `e6d2278` |

## Verification results

| Check | Status | Observed result and reproduction |
|---|---|---|
| Original red checkpoint | FAIL as expected | Server exit 1 with 8 failures and 2 passes. Client focused exit 1 with 1 failure and 2 passes. [Exact assertions](red.md). |
| Server lockfile install | PASS | `npm.cmd --prefix server ci --ignore-scripts --no-audit --no-fund` installed 93 packages and exited 0. A second clean `ci` with `--offline` also installed 93 and exited 0 using the populated cache. Registry access was used for the initial install. |
| Dependency advisory lookup | PASS | `npm.cmd --prefix server audit --omit=dev --json` exited 0 with zero listed vulnerabilities at run time. The lockfile resolved Express 5.3.0, `pg` 8.23.1 and `jsonwebtoken` 9.0.3. |
| Final HTTP suite | PASS | `npm.cmd --prefix server test` on Node 24.21.0 and `node --test server/test/*.test.mjs` on Node 22.23.5 both exited 0 with 10/10. The npm command also passed with only a temporary `server/.env` supplying `DATABASE_URL`. PostgreSQL 17.12 on Windows, separate initially empty test database, generated schema and upload directory per test. The original assertion files match `dd31c85` byte-for-byte in Git. |
| Positive startup, twice-seed and process restart | PASS | `node checks/pa4/phuc/verify.mjs runtime` on Node 22.23.5 exited 0. Standard seed produced five users and three position keys. Re-seeding left rows, hashes and clock unchanged. Express was available in 293 ms. Restart without seed took 346 ms and retained the updated public title, separate draft and `Closed` clock at `2026-10-31T00:00:00+07:00`. Separate first-run profile returned public 404 with no position keys. [Runtime JSON](runtime.json). |
| Publication and shared lock | PASS with fixture | Original R1 tests verified the fixture application's foreign key, rollback on callback failure and preservation of both published and draft snapshots. The process-level runtime probe observed publication blocked in PostgreSQL on the campaign lock. After a competing fixture confirmation committed, publication returned `409 SCHEDULE_LOCKED` and both snapshots remained unchanged. [Runtime JSON](runtime.json). |
| Per-file course checker | PASS | Separate fresh standard schemas and Express processes. Original course checker with `--only 01-auth.md` had 5/5 examples and `--only 02-campaigns.md` had 6/6. Both exited 0. The auth report redacts runtime JWT value fragments in checker notes. [Auth report](contract-01-auth.json) · [Campaign report](contract-02-campaigns.json). |
| React tests and build | PASS | `npm.cmd --prefix client test` and `npm.cmd --prefix client run build` on Node 24.21.0 exited 0 with 26/26 and 92 modules built. Node 22.23.5 direct equivalents `node --test client/tests/*.test.js` and `node node_modules/vite/bin/vite.js build` from `client/` for Vite also exited 0 with the same counts. |
| Real API Chromium | PASS | Chromium 158.0.8127.37, JavaScript enabled, built Vite preview with loopback Express and PostgreSQL, browser external requests blocked. Verified C1–C3, direct route, relative API proxy, Back, secret rotations during restore and active navigation, safe return including query and hash, rejected external return, delayed server 401, wrong credentials, actual 500 and network recovery. The expired form had accessible labels and 44 px minimum measured controls at 360, 768 and 1280 px with no document overflow. [Browser JSON](browser.json) · [360 px capture](expired-login-360.png). |
| PA3 mock regression | PASS | `node --test mock/tests/server.test.mjs` exited 0 with 3/3. The mock, prototype, older app scaffold, course checker and peer contract files have no diff from `ff91dcd`. |
| S2 scoped history inspection | PASS | `git log --all --no-textconv --name-only -G '(JWT_SECRET\|DATABASE_URL\|BEGIN [A-Z ]*PRIVATE KEY)'` identified examples, config references and planning/tests. The `.env` path history scan had no matching committed runtime env files. This was a targeted inspection of local reachable refs. |
| Full aggregate checker, Trung and Trọng owner tests, C4–C11, upload/CV privacy and release ZIP | NOT RUN | Requires both domain implementations and the release copy. No candidate PA4 backend slice for Trung was available on any local branch or local remote-tracking ref. Existing PA3 implementations remain inputs only. |
| Constrained Linux grading image and full rendered Nu | NOT RUN | Windows Node 22 and PostgreSQL 17 were available. No extracted PA4 release was supplied. The changed login form's Chromium Accessibility tree is covered separately. The standalone PA4 rubric PDF was absent locally. |

For reproduction, install dependencies and build the client per [BACKEND.md](../../../BACKEND.md). Set `DATABASE_URL` to an empty dedicated local review database. From the repository root run `node checks/pa4/phuc/verify.mjs runtime`. For `node checks/pa4/phuc/verify.mjs browser`, set `CHROMIUM_EXECUTABLE` to a local Chrome/Chromium binary and `PLAYWRIGHT_MODULE` to the installed Playwright module path if it is outside normal Node resolution. Set `PA4_EVIDENCE_DIR` to a directory if JSON and PNG output should be saved. The script supplies fresh JWT keys, creates its own schemas and directories, and starts Express and Vite on isolated ports. The 500 scenario temporarily renames the users table inside the disposable test schema and restores it before Retry. The delayed 401 comes from Express, paused in Playwright until after sign-in. The network scenario aborts the selected browser request.

## Review focus and integration decisions

- **Trọng** should review the shared lock and always acquire it before setup or scheduling rows. Update `campaign_state.interview_date` and `schedule_confirmed` in the same transaction as the domain write. Bind `afterPublish` to update qualifications and mark provisional schedules unsaved. Confirm the `DEMO_ADVANCE_ENABLED` default and confirm the closed and post-interview transitions with real schedule records.
- **Trung** should consume the A01–A03 fixtures and initialize the next application number to four. Bind `listSubmissions`, create a position foreign key and cover duplicate lookup order and concurrent duplicates through resource 04. Keep the A01 note in Executive projections only. Review CV size, encoding, private storage and ownership with both owners before enabling production routes.
- **Both owners** should confirm migration ordering, shared middleware and `campaignHooks` transaction context, then replay each contract against a separate fresh seed. The aggregate checker and C1–C11 walkthrough follow integration. Keep `mock/data/campaign.json` and the fictional `mock/data/demo-cv.pdf` in the ZIP because the PA4 seed manifest references them. [Exact interfaces](../../../docs/superpowers/plans/2026-12-01-pa4-phuc-interfaces.md).
