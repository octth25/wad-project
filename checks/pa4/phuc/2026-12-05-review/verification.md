# Backend review follow-up

December 5, 2026, Asia/Bangkok. Windows x64, Node 22.23.5, npm 11.19.0 and PostgreSQL 17.12. The HTTP tests used the dedicated loopback `clubflow_pa5_test` database, temporary schemas and temporary uploads. The database service was stopped after verification.

## Configuration and the original auth file

`git rev-parse dd31c85:server/test/auth.test.mjs` and `git hash-object --no-filters server/test/auth.test.mjs` both reported `7e798487790f13d16233f1d80a3a06f860f59c3d`. The path has a specific Prettier exclusion to retain those exact bytes and remains in the lint and test scopes.

| Check | Red | Green |
| --- | --- | --- |
| `node --test --test-reporter=tap server/test/config.test.mjs` | 1 pass, 1 fail, exit 1. The isolated child exited 0 where the test expected exit 1. Regression commit `cfe8999`. | 2 pass, exit 0 after `1b0729a`. The root invocation still selects `server/.env` and respects environment overrides. |
| `node --test --test-reporter=tap --test-name-pattern="^S2 " server/test/auth.test.mjs` in an exported copy with fictional `server/.env` | 0 pass, 1 fail, exit 1. The child emitted `Could not start ClubFlow` after proceeding past JWT configuration. | 1 pass, exit 0 with the fixed `config.mjs`. The child reported `JWT_SECRET is required` before startup. |

An initial attempt to run the auth fixture copy lacked `mock/data/campaign.json` and stopped before S2. The rerun exported `mock/data` and produced the red and green results above.

## BACKEND HTTP replay

With `TEST_DATABASE_URL` set to the dedicated test database and `PA4_EVIDENCE_DIR` set to a capture directory, run the recorded commands from the repository root.

```sh
node --test --test-reporter=tap --test-name-pattern="^S5 " checks/pa4/phuc/replay-backend.mjs
node --test --test-reporter=tap checks/pa4/phuc/replay-backend.mjs
```

The first command on the old replay failed at `POST /api/applications`. Express returned 201 for valid PDF bytes and the replay expected 400 based on the old filename policy. The updated replay exited 0 with 12/12, one standard-seed schema per rule. S5 verified a 400 for invalid PDF bytes with no state or file changes, then a 201 with fictional PDF bytes and the normalized display name `resume.txt.pdf`, followed by a byte-identical authorized download. The [captured exchanges](backend-http.json) use `…` for issued tokens.

A separate local check parsed the `http` fences in `BACKEND.md`, signed in the documented aliases, sent the requests in order and checked the documented statuses, headers and JSON. It passed 8/8 sections using 8 independent standard seeds.

| Section | Exchanges |
| --- | ---: |
| R1 | 7 |
| R5 | 2 |
| R6 | 5 |
| R7 | 11 |
| R8 | 15 |
| S3 | 1 |
| S4 | 12 |
| S5 | 3 |

## PA5 local gates

`npm run format:check`, `npm run lint`, and `npm run test:all` exited 0. The test wrapper reported 28/28 client, 3/3 mock, and 75/75 PA4 server, with zero skips and all three child exits 0. The original course checker, Chromium and final ZIP checks were not rerun for this review follow-up. The [integrated PA4 results](../../trung-review-closeout.md) record their prior scope.
