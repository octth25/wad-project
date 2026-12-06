# Independent Peer Review — Phúc (`24127107`) PA#5 Gate Engineering & GitHub Actions

- **Reviewer:** Nguyễn Hải Trọng (`24127311`)
- **Review Date:** `2026-12-06` (Asia/Bangkok)
- **Reviewed Revision:** Branch `Trọng` at `fe912ce3ddc2eb3478e972fcc27e3acf2779c50d` (includes PR #46 `c8b291d`, PR #47 `b304f07`, PR #49 `0cb9f71`, PR #51 `97debff`, PR #52 `fe912ce`)
- **Reviewed Commits:** `e373cbb`, `26aecac`, `47d5fd9`, `6bea085`, `f378e78`, `32af11e`, `5a98267`, and `cfe8999` (`.prettierignore` / `server/test/auth.test.mjs` restoration)
- **Reviewer Environment:** Windows x64, Node.js `v24.21.0`, npm `11.19.0`, local service `postgresql-x64-18` (`Stopped`, `StartType: Manual`)
- **Overall Verdict:** **PASS on Gate Implementation & Non-Weakening · GAP on Published CI Evidence & `checks/ci-runs.png`** (2 blocking publication items before PA#5 final consolidation)

---

## Summary Table

| Audit Area | Status | Key Evidence |
| --- | --- | --- |
| 1. Command parity (`package.json` ↔ `.github/workflows/ci.yml`) | **PASS** | Exact same 3 root commands (`npm run format:check`, `npm run lint`, `npm run test:all`) run independently on every push and PR to `main`; no `paths` filter silently skipping gates. |
| 2. `AI-LOG.md` & historical test preservation | **PASS** | `.prettierignore` excludes `/AI-LOG.md` and `/server/test/auth.test.mjs`; `npx prettier --file-info` reports `ignored: true` for both; `AI-LOG.md` blob hash unchanged across `26aecac` (`442d1f56d78cbabdc8d8a3d23f27ce156a97d454`); `git diff dd31c85 HEAD -- server/test/auth.test.mjs` empty. |
| 3. Non-weakening audit | **PASS** | `0` `\|\| true`, `0` `continue-on-error: true`, `0` `.skip`/`.only`/`.todo` tests, `--max-warnings=0`, `reportUnusedDisableDirectives: "error"`. Exactly 4 justified line-level `no-control-regex` disables retaining security regexes. |
| 4. Local execution (`format:check`, `lint`, `test:all` guard, `client` & `mock` suites) | **PASS** | `npm ci --ignore-scripts` exit `0`; `format:check` exit `0` (`git status --short` unchanged); `lint` exit `0`; `test:all` without `TEST_DATABASE_URL` exit `1`; `client` `28/28` exit `0`; `mock` `3/3` exit `0`. |
| 5. Local execution (`server` PostgreSQL suite via `test:all`) | **NOT RUN (host prerequisite)** | Local Windows service `postgresql-x64-18` is stopped (`127.0.0.1:5432` closed; requires Administrator elevation). Phúc's local transcript (`checks/pa5/phuc/local-gates.txt`) and PR #49 merge review (`checks/pa4/phuc/merge-pa4-review.md`) passed `75/75` and `77/77` respectively. Must run on `final` tag for `checks/gates-final.txt`. |
| 6. Red/green CI evidence & `checks/ci-runs.png` | **GAP (Blocking)** | Local red/green transcripts exist in `checks/pa5/phuc/local-gates.txt`, but the 6 probe commits (`6537c67`/`96f4be3`, `29fda7e`/`f979b65`, `66a3119`/`a277fc6`) are not pushed to `origin`, no GitHub Actions red/green run URLs are recorded yet, and `checks/ci-runs.png` is absent. |

---

## 1. Command Parity & Non-Weakening Audit — PASS

### 1.1 Exact command parity (`package.json` ↔ `.github/workflows/ci.yml`)

| Gate | Root `package.json` Script | `.github/workflows/ci.yml` Job & Step | Parity |
| --- | --- | --- | --- |
| **Formatter** | `"format:check": "prettier --check .prettierrc.json eslint.config.mjs package.json client server mock scripts .github/workflows BACKEND.md FRONTEND.md"` | `formatter` (`Formatter`): `npm ci --ignore-scripts` → `npm run format:check` | **Exact match** |
| **Linter** | `"lint": "eslint --max-warnings=0 eslint.config.mjs client mock server scripts"` | `lint` (`ESLint`): `npm ci --ignore-scripts` → `npm run lint` | **Exact match** |
| **Tests** | `"test:all": "node scripts/test-all.mjs"` | `tests` (`Client, mock, and PA4 HTTP tests`, `postgres:17` service): `npm --prefix client ci --ignore-scripts`, `npm --prefix server ci --ignore-scripts`, `npm run test:all` with step-scoped `TEST_DATABASE_URL` | **Exact match** |

- **CI triggers:** Verified `.github/workflows/ci.yml` lines 3–6 (`f378e78` removed `branches: [main]` under `push:`):
  - `on: push:` triggers on **every push to every branch** with **no `paths` or `paths-ignore` filter**.
  - `pull_request: branches: [main]` remains intact.
- **Workflow parser fix (`32af11e`):** Correctly moved `TEST_DATABASE_URL: postgresql://clubflow_test:clubflow_ci_only@127.0.0.1:${{ job.services.postgres.ports[5432] }}/clubflow_pa5_test` from job-level `env` to the `npm run test:all` step `env`, resolving GitHub Actions' rejection of `job` context at job scope without weakening the job.
- **Legacy build job isolation:** The PA#2 scaffold `build` job (`1cf1ae0`, `npm run build` for `apps/api` and `apps/web`) stays a separate 4th job and is not misrepresented as a PA#5 gate.

### 1.2 `AI-LOG.md` & historical regression preservation

- `.prettierignore` explicitly excludes:
  - Line 2: `/AI-LOG.md`
  - Line 4: `/server/test/auth.test.mjs` (added in `cfe8999` alongside restoring the original PA#4 auth regression)
- Live Prettier runtime check:
  - `npx.cmd prettier --file-info AI-LOG.md` → `{ "ignored": true, "inferredParser": null }`
  - `npx.cmd prettier --file-info server/test/auth.test.mjs` → `{ "ignored": true, "inferredParser": null }`
- Git history invariance check across the bulk baseline format commit `26aecac` (119 files formatted):
  - `git rev-parse 26aecac~1:AI-LOG.md` → `442d1f56d78cbabdc8d8a3d23f27ce156a97d454`
  - `git rev-parse 26aecac:AI-LOG.md` → `442d1f56d78cbabdc8d8a3d23f27ce156a97d454`
  - `git diff 26aecac~1 26aecac -- AI-LOG.md` → empty (byte-for-byte identical)
  - `git diff dd31c85 HEAD -- server/test/auth.test.mjs` → empty (original PA#4 red auth test preserved verbatim)

### 1.3 Non-weakening diff audit

- **Ignored failures / CI bypasses:** `0` occurrences of `|| true` or `continue-on-error: true` in `.github/workflows/ci.yml`, `package.json`, or `scripts/test-all.mjs`.
- **Child exit propagation (`scripts/test-all.mjs`):** Checks `process.env.TEST_DATABASE_URL?.trim()` and exits `1` before running any child suite if unset; executes `npm --prefix client test`, `node --test mock/tests/server.test.mjs`, and `npm --prefix server test`, printing each child exit code and setting `process.exitCode = code` on any non-zero exit so failures never get swallowed.
- **ESLint strictness (`eslint.config.mjs` & `47d5fd9`):**
  - Extends `js.configs.recommended`, enforces `linterOptions: { reportUnusedDisableDirectives: "error" }`, `react/jsx-uses-vars: "error"`, `no-unused-vars: ["error", { ignoreRestSiblings: true }]`, and `--max-warnings=0`.
  - Actually fixed a real unused variable in `client/src/features/scheduling/InterviewSchedulePage.jsx:218` (`- const unassignedRows = rows.filter((row) => row.status === "Unassigned");`) instead of disabling `no-unused-vars`.
  - Contains exactly **4** line-level `eslint-disable-next-line no-control-regex` directives, each with an inline justification preserving intentional ASCII control-character security checks:
    1. `client/src/features/applicant/applicationForm.js:24`
    2. `client/src/features/auth/paths.js:8`
    3. `mock/routes/applications.mjs:67`
    4. `server/src/services/application-submission.mjs:38`
- **Test weakening check:** `0` occurrences of `.skip`, `.only`, `.todo`, `skip: true`, or `todo: true` across `client/tests/`, `mock/tests/`, and `server/test/`.
- **Pinned dependencies:** `package.json` pins exact versions (`prettier: 3.10.2`, `eslint: 9.39.5`, `@eslint/js: 9.39.5`, `eslint-plugin-react: 7.37.5`, `globals: 16.5.0`) so fresh installs via `npm ci --ignore-scripts` are deterministic.

---

## 2. Local Fresh-Run Execution

Executed on `2026-12-06` on branch `Trọng` at `fe912ce` (Windows x64, Node `v24.21.0`, npm `11.19.0`):

| Command | Exit Code | Result & Observed Output |
| --- | --- | --- |
| `npm.cmd ci --ignore-scripts` | `0` | **PASS** — `added 398 packages, and audited 401 packages in 20s` (reports ESLint 9 deprecation warning and the 5 pre-existing legacy root workspace advisories in `apps/` already documented by Phúc). |
| `npm.cmd run format:check` | `0` | **PASS** — `All matched files use Prettier code style!`. Verified strictly non-writing: `git status --short` was empty both before and after execution (`unchanged=True`). |
| `npm.cmd run lint` | `0` | **PASS** — `eslint --max-warnings=0 eslint.config.mjs client mock server scripts` returned zero errors and zero warnings. |
| `npm.cmd run test:all` *(without `TEST_DATABASE_URL`)* | `1` | **PASS (guard verified)** — Printed `Set TEST_DATABASE_URL to a dedicated PostgreSQL 17 test database.` and exited `1` before running any child suite. |
| `npm.cmd --prefix client test` | `0` | **PASS** — `28` pass, `0` fail, `0` skipped (`395.07ms`). |
| `node --test mock/tests/server.test.mjs` | `0` | **PASS** — `3` pass, `0` fail, `0` skipped (`23046.11ms`). |
| `npm.cmd run test:all` *(full run with PostgreSQL `server` tests)* | **NOT RUN** | **Blocked by local host prerequisite:** Windows service `postgresql-x64-18` is `Stopped` (`StartType: Manual`; `Test-NetConnection 127.0.0.1 -Port 5432` returned `TcpTestSucceeded=False`) and requires Administrator elevation to start. Not claimed as executed in this review; must be run against an empty isolated PostgreSQL 17 test DB on the `final` tag for `checks/gates-final.txt`. |

---

## 3. Red/Green Evidence & `checks/ci-runs.png` Audit — GAP

### 3.1 Local red/green gate evidence (`checks/pa5/phuc/local-gates.txt`) — PASS (local only)

Each of the three required gates has distinct, gate-specific local red failure output and a matching green restoration in `checks/pa5/phuc/local-gates.txt`:

- **Formatter:**
  - Real in-repo baseline: `e373cbb` flagged 119 files (exit `1`) → `26aecac` formatted scope (exit `0`).
  - Deliberate probe: local commit `6537c67` failed `format:check` on `client/src/features/auth/paths.js` (exit `1`) → `96f4be3` restored (exit `0`).
- **Linter:**
  - Deliberate probe: local commit `29fda7e` failed `lint` with `no-unused-vars` on `pa5LintProbe` in `scripts/test-all.mjs:8:7` (exit `1`) → `f979b65` restored (exit `0`).
- **Tests:**
  - Deliberate probe: local commit `66a3119` failed `test:all` on existing client test #12 (`each Apply link targets its own position`: expected `/positions/content/apply`, got `/positions/content/apply-probe`, exit `1`) while mock (`3/3`) and PA#4 server (`75/75`) suites still ran and passed → `a277fc6` restored (`28 + 3 + 75`, exit `0`). Real committed PA#4 red→green pairs also exist in history (`092ef40`→`123faa6`, `cfe8999`→`1b0729a`, `14be974`→`d9c5eb8`, `283df57`→`57807f0`).

### 3.2 Remote / GitHub Actions gaps — GAP (Blocking before final consolidation)

1. **Probe commits are not pushed to `origin` yet:**
   - `git ls-remote --heads --tags origin` lists only `Phúc`, `Trung`, `Trọng`, `main`, `pa2`, `pa3`, `pa4`, `pa5` (zero `codex/pa5-evidence-*` branches and zero tags).
   - `git rev-parse --verify` confirms none of the 6 probe SHAs (`6537c67`, `96f4be3`, `29fda7e`, `f979b65`, `66a3119`, `a277fc6`) exist in the shared repository yet.
   - Because the PA#5 rubric opens every commit named in `HARNESS.md` and requires real CI red/green evidence, those commits (or equivalent real red/green CI runs) must be pushed to GitHub Actions and their run URLs/SHAs recorded before `HARNESS.md` is finalized.
   - *(Note: `gh` CLI is not installed on this reviewer machine and unauthenticated REST API access to `octth25/wad-project` returns HTTP 404 because the repository is private; live Actions history could not be queried from this terminal.)*
2. **`checks/ci-runs.png` is missing:**
   - Checked `checks/` on `fe912ce`: `checks/ci-runs.png` does not exist yet.
   - Required by PA#5 Criterion 2 to show authentic GitHub Actions history spanning more than one milestone and including at least one red run followed by the green commit that fixed it.

### 3.3 Minor non-blocking notes

- **Server test count drift since `32af11e`:** `checks/pa5/phuc/local-gates.txt` was captured on `32af11e` (`75` server tests). Subsequent PA#4 PRs #48–#50 increased the server suite to `77` tests (verified in `checks/pa4/phuc/merge-pa4-review.md`). The final-tag run in `checks/gates-final.txt` will reflect the current test totals.
- **`HARNESS.md` in Prettier scope (optional):** `HARNESS.md` was added after `e373cbb` (`cf8cbf4`) and is not in `package.json`'s `format:check` file list. This is non-blocking; decide during final consolidation whether to keep `HARNESS.md` outside Prettier or include it alongside `BACKEND.md` and `FRONTEND.md`.

---

## Action Items for Phúc Before Final Consolidation

1. **[Blocking] Publish red/green CI evidence runs:** Run the human publication steps from `checks/pa5/phuc/HARNESS-handoff.md` for `codex/pa5-evidence-format`, `codex/pa5-evidence-lint`, and `codex/pa5-evidence-test` (pushing each red SHA first, waiting for `conclusion: failure` and inspecting the failed step log, then fast-forwarding to the green SHA and confirming `conclusion: success`). Send Trọng the exact live GitHub Actions run URLs, head SHAs, and job conclusions to replace the `[PENDING: Phúc]` markers in `HARNESS.md` Section 2.
2. **[Blocking] Capture `checks/ci-runs.png`:** Capture the repository's authentic GitHub Actions page (`https://github.com/octth25/wad-project/actions`) into `checks/ci-runs.png` showing runs from more than one milestone (e.g., PA#2/PA#3 plus PA#5) including at least one red run followed by its green correction commit.
3. **[Coordinate for `final` tag]:** Once all PA#5 deliverables are merged and approved, confirm the fresh-copy `npm ci --ignore-scripts` + `npm run format:check` + `npm run lint` + `npm run test:all` commands succeed cleanly on the `final` tag to generate `checks/gates-final.txt`.


---

## Post-Merge Verification (`2026-12-06`, revision `791c73f`)

Re-verified after merging `origin/pa5` (`3764012`, incorporating PR #53 `ab0b7d3`, PR #54 `f7b342b`, and PR #55 `3764012`) into `Trọng` (`791c73f`):

1. **Blocking Item 1 — Published red/green GitHub Actions runs: RESOLVED.**
   - [checks/pa5/phuc/ci-runs.md](../phuc/ci-runs.md) and [checks/pa5/phuc/HARNESS-handoff.md](../phuc/HARNESS-handoff.md) record all six completed GitHub Actions runs from December 6, 2026:
     - **Formatter:** [Red #40](https://github.com/octth25/wad-project/actions/runs/47639980915) (`6537c67`, `Formatter` failed on `client/src/features/auth/paths.js` while ESLint, Tests, and Build passed) → [Green #43](https://github.com/octth25/wad-project/actions/runs/47640209939) (`96f4be3`, all 4 jobs passed).
     - **ESLint:** [Red #41](https://github.com/octth25/wad-project/actions/runs/47639984166) (`29fda7e`, `ESLint` failed on `pa5LintProbe` `no-unused-vars` while Formatter, Tests, and Build passed) → [Green #44](https://github.com/octth25/wad-project/actions/runs/47640212691) (`f979b65`, all 4 jobs passed).
     - **Tests:** [Red #42](https://github.com/octth25/wad-project/actions/runs/47639987741) (`66a3119`, `Client, mock, and PA4 HTTP tests` failed on client Apply link assertion while mock `3/3`, server `75/75`, Formatter, ESLint, and Build passed) → [Green #45](https://github.com/octth25/wad-project/actions/runs/47640216058) (`a277fc6`, all 4 jobs passed).
   - *(Note: The three temporary `codex/pa5-evidence-*` branches were pruned from `origin` after the runs completed; the permanent GitHub Actions run URLs and `checks/pa5/phuc/ci-runs.md` retain the commit SHAs, conclusions, and failure logs.)*
2. **Blocking Item 2 — Authentic `checks/ci-runs.png`: RESOLVED.**
   - Visually inspected [checks/ci-runs.png](../../ci-runs.png) (`2545 × 2273` px, 1,321,581 bytes). Confirms authentic GitHub Actions UI in newest-first order showing PA#5 green corrections (`#45`–`#43`) directly above PA#5 red failures (`#42`–`#40`), alongside PA#4 runs (`#31`–`#36`) and PA#3 runs (`#21`–`#26`).
3. **Pre-tag fresh-copy rehearsal & `HARNESS.md` formatter scope decision: CONFIRMED.**
   - [checks/pa5/phuc/final-copy-rehearsal.txt](../phuc/final-copy-rehearsal.txt) confirms clean installs (`npm ci --ignore-scripts`) and all three gates passing on `fe912ce` (`28/28` client, `3/3` mock, `77/77` PA#4 server on PostgreSQL `17.12`, exit `0`).
   - **Team decision on `HARNESS.md`:** Confirmed keeping `HARNESS.md` **outside** `npm run format:check` for this release (recorded in [HARNESS-handoff.md](../phuc/HARNESS-handoff.md) line 57 and `HARNESS.md` Section 2) so assembling and reviewing the final dossier does not expand Prettier scope or trigger late reformatting churn.
4. **Updated Peer-Review Verdict:** **APPROVED for PA#5 consolidation.** Remaining release step is the human-executed `final` tag and fresh-copy capture into `checks/gates-final.txt`.
