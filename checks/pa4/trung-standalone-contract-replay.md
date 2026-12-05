# PA4 standalone screening and results replay

On December 5, 2026 (Vietnam time), an exported copy of `pa4` at `0cb9f71` with the changes to `05-screening.md` and `08-results.md` was checked on Windows with Node `24.22.3` and PostgreSQL 17. The exported server used the existing installed dependencies. Each run used a fresh standard seed in a separate PostgreSQL schema, a separate private upload directory, and a loopback Express server.

The original checker was run with `node tools/contract-check.mjs --base http://127.0.0.1:<port> --only <resource.md> --json <report.json>` for each resource. Every individual command exited 0.

| Resource | Passed |
| --- | ---: |
| `01-auth.md` | 5/5 |
| `02-campaigns.md` | 6/6 |
| `03-interview-setup.md` | 2/2 |
| `04-applications.md` | 6/6 |
| `05-screening.md` | 7/7 |
| `06-schedules.md` | 13/13 |
| `07-assessments.md` | 13/13 |
| `08-results.md` | 21/21 |

The same command without `--only`, against one additional fresh standard seed, exited 1 with **53/73** examples passed. Its first failure was `05-screening.md:15`, where `POST /api/applications` expected 201 after resource 04 had already created A04 and the server returned 409. The remaining failures were 8 setup requests in 07 and 11 in 08 replaying screening, scheduling, clock or assessment operations on state already prepared by earlier files.

An earlier Node `25.1.0` run wrote passing JSON for 02–04, but those three checker processes crashed during shutdown with a Windows libuv `UV_HANDLE_CLOSING` assertion. The exit results in the table are from the complete Node 24 rerun. This check covered contract replay against Express. Final ZIP rehearsal and browser checks were outside this run.
