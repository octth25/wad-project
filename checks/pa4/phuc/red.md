# Original failing checks

Run on 2026-12-01 from the contract checkpoint `d5dc566` with the test files committed alongside this record. Node 24.21.0 on Windows and a dedicated, empty PostgreSQL 17 database on loopback. Each HTTP test migrated its own schema. Local sandbox denied loopback with `EACCES` in an earlier bootstrap attempt. The run below had loopback access and reached the HTTP assertions.

| Command | Observed exit and count | Original assertion results |
|---|---|---|
| `npm.cmd --prefix server test` with `DATABASE_URL` set to the empty PA4 test DB | Exit 1, 2 passed, 8 failed | S1, S3 and S4 auth controls returned 404 instead of 200 because `/auth/login` was absent. R1 first-run public read returned `ROUTE_NOT_FOUND` instead of `CAMPAIGN_NOT_PUBLISHED`. The other three R1 tests and S4 campaign guard test received 404 instead of 200 from their initial campaign operation. |
| `node --test client/tests/pa4-session.test.js` | Exit 1, 2 passed, 1 failed | After a protected 401, `getSessionToken()` returned `'active-token'`, expected `null`. |

S2 already passed at the bootstrap checkpoint because config validation preceded the auth feature. The bootstrap platform test also passed. The delayed-401 positive safety control and login/500/network preservation controls already passed on the PA3 client. These pre-existing passes are preserved.
