# PR #49 conflict resolution

Verified on December 5, 2026, Asia/Bangkok, on Windows with Node 22.23.5 and PostgreSQL 17.12. The local merge combines `Phúc` at `58fa3ff` and `origin/pa4` at `8fd37b4`. The original [PR #49](https://github.com/octth25/wad-project/pull/49) reported four conflicts.

- `AI-LOG.md` and `brief.md` retain the PA4 file bytes followed by Phúc’s appended entries and this follow-up.
- `application-submission.mjs` keeps the PA4 validation of the actual PDF bytes and normalizes the reported media type to `application/pdf`. The download filename and private storage behavior remain intact.
- `scheduling.mjs` keeps the PA4 fix that reports all missing assignment fields. The imported R6 and S5 regressions were formatted with Prettier with their assertions intact.
- The existing startup fix and the `auth.test.mjs` blob from `dd31c85` were retained.

| Command | Local result |
| --- | --- |
| `git merge --no-commit --no-ff origin/pa4` | Exit 1 before resolution. Four conflicts in the files above. |
| `npm run format:check` | Initially exit 1 for the formatting of the two incoming test files. Exit 0 after formatting those files. |
| `npm run lint` | Exit 0. |
| `npm run test:all` | Exit 0. Client 28/28, mock 3/3, server 77/77, with zero skips. |
| `node --test --test-reporter=tap checks/pa4/phuc/replay-backend.mjs` | Exit 0, 12/12 independent standard-seed replays. |

The last two commands used the dedicated loopback `TEST_DATABASE_URL` and temporary schemas and upload paths. `PA4_EVIDENCE_DIR` pointed to a local ignored directory for the HTTP capture. The test PostgreSQL instance was stopped afterwards. The original contract checker, Chromium and the release ZIP were not rerun for this merge.
