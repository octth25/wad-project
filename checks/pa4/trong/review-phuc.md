# Independent Peer Review of Phúc (`24127107`) — PA#4 Platform, Auth, Campaigns & 401 Recovery

- **Reviewer:** Nguyễn Hải Trọng (`24127311`)
- **Review Date:** 2026-12-02 (Asia/Ho_Chi_Minh)
- **Reviewed Branch / Baseline:** `Trọng` (integrated Phúc slice via PR #29 `4e9b31e`)
- **Phúc Checkpoints Inspected:**
  - `d5dc566` — `docs(pa4): define auth and campaign contracts and shared interfaces`
  - `dd31c85` — `test(pa4): add failing HTTP checks for auth and campaign rules`
  - `37cb1cd` — `feat(pa4): implement JWT auth, role guards and demo account seeding`
  - `9beb433` — `feat(pa4): implement persistent campaign draft and publication`
  - `4e9b31e` — `Merge pull request #29 from octth25/Phúc`
- **Environment:** Windows, Node.js `v24.21.0`, local PostgreSQL 17 (isolated per-test schemas via `server/.env`, zero real secrets printed).
- **Verdict:** **APPROVED (no blocking defects).**

---

## 1. Independent Verification Results

| Area | Check / Command | Status | Observed Evidence |
|---|---|---|---|
| **Lockfile & install scripts** | Inspected `server/package.json` & `server/package-lock.json` (`hasInstallScript` scan) | **PASS** | `93` locked packages (`express ^5.3.0`, `jsonwebtoken ^9.0.3`, `pg ^8.16.3`); `hasInstallScript: []` — zero postinstall/preinstall/native build scripts. `server/.env.example` uses safe placeholder DSN and blank `JWT_SECRET=`. |
| **Missing & short `JWT_SECRET` (`S2`)** | `node --env-file-if-exists=.env --test test/auth.test.mjs` + direct `readConfig` probe with `"too-short"` | **PASS** | Missing secret exits `1` before listening (`JWT_SECRET is required`); short (<32 bytes) secret throws `JWT_SECRET is required and must contain at least 32 bytes.` |
| **JWT, roles & passwords (`S1`, `S3`, `S4`)** | Code audit of `server/src/middleware/auth.mjs`, `server/src/routes/auth.mjs`, `server/src/services/passwords.mjs`, `server/src/app.mjs` + `test/auth.test.mjs` | **PASS** | HS256 pinned via `algorithms: ["HS256"]`; `exp` enforced (`expiresIn: "24h"`, `Number.isInteger(claims.exp)`); every protected call queries `users` by `claims.sub` and enforces `user.role === claims.role`. Passwords use salted `scrypt` + `timingSafeEqual` with dummy-salt work for unknown emails, yielding equal `401 INVALID_CREDENTIALS`. Zero `cors()` middleware and zero `Access-Control-Allow-Origin` / `Access-Control-Allow-Credentials` headers (`S3`). All SQL queries use `$1..$n` placeholders (`S1`). |
| **Campaign `R1`, clock & lock protocol** | Code audit of `server/src/routes/campaigns.mjs`, `server/src/services/{campaign-draft,campaign-state,demo-clock}.mjs`, `server/db/migrations/{000,010,011}*.sql`, `server/db/seed.mjs` + `test/campaigns.test.mjs` | **PASS** | `first-run` draft stays private (`404 CAMPAIGN_NOT_PUBLISHED` publicly until publish); invalid fields/dates/quotas preserve both saved draft and public snapshot; `closesOn >= interviewDate` blocked `400`; `afterPublish` runs inside `withCampaignTransaction` before deleting unreferenced `campaign_positions` so FK rollback is atomic; `withCampaignTransaction` acquires `SELECT ... FROM campaign_state WHERE id = $1 FOR UPDATE`; `DEMO_ADVANCE_ENABLED=false` returns `409 DEMO_PHASE_BLOCKED`; `Closed → PostInterview` stays blocked until `schedule_confirmed = true`. `index.mjs` listens on `0.0.0.0:PORT` and requires pre-seeded DB (`npm start` never auto-seeds). |
| **History integrity (no test weakening)** | `git diff dd31c85..HEAD -- server/test/auth.test.mjs server/test/campaigns.test.mjs server/test/platform.test.mjs` | **PASS** | Empty diff (`0` bytes changed) between original red-test commit `dd31c85` and `HEAD`. Original red assertions pass unmodified against final production code. |
| **Focused server HTTP suite** | `Push-Location server; node --env-file-if-exists=.env --test test/platform.test.mjs test/auth.test.mjs test/campaigns.test.mjs` | **PASS** | `EXIT=0` — **`tests 10`, `pass 10`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`** (`4088.68 ms`). |
| **Client session `401` unit suite** | `node --test client/tests/pa4-session.test.js` + code audit of `client/src/api/http.js`, `client/src/features/auth/{AuthContext.jsx,session.js}` | **PASS** | `EXIT=0` — **`tests 3`, `pass 3`, `fail 0`** (`99.12 ms`). Verified object-identity session snapshots (`expireSession(requestSession)`) prevent delayed stale-token `401`s from clearing a newer login, while wrong credentials, `500`, and network failures preserve session/retry flow. |
| **Client `401` Chromium browser suite** | Inspected `checks/pa4/phuc/browser.json` & `checks/pa4/phuc/review.md` | **NOT RE-RUN LOCALLY (evidence inspected)** | Browser recovery was **not re-executed** in Chromium during this review; inspected Phúc's recorded `checks/pa4/phuc/browser.json` (`PASS` on Chromium `158.0.8127.37`, external requests blocked, `0` uncaught page errors, covering secret rotation on reload & navigation, delayed `401`, `500`, network retry, `360/768/1280px` overflow/44px checks, and external return rejection). Will be re-verified during the integrated C1–C11 built `client/dist/` browser walkthrough. |

---

## 2. Cross-Domain Integration Notes (Verified Against Trọng's Slice)

- `withCampaignTransaction(pool, cb)` and `requireUnlocked(state)` integrated cleanly with Trọng's C4/C8–C10 routes and passed two real concurrent `Promise.all` `campaign_state FOR UPDATE` race subtests (`R7`) with zero deadlocks.
- `campaignHooks.afterPublish(db, { positionIds })` running inside the publication transaction *before* `DELETE FROM campaign_positions` cleanly supports pruning `interview_setup_interviewer_positions` without FK violations.
- `demo-clock.mjs` (`Closed → PostInterview` gated on `schedule_confirmed = true`) and `campaign_state.interview_date` sync passed all isolated `06-schedules.md` and `07-assessments.md` contract replays.

---

## 3. Non-Blocking Suggestions / Observations

1. **`S2` short-secret test coverage (minor):** `server/src/config.mjs` properly rejects secrets shorter than 32 bytes (verified directly via `readConfig`), while `server/test/auth.test.mjs` (`S2`) currently spawns a child process only for a missing `JWT_SECRET`. Adding a short-secret child-process case is optional but not blocking since config enforcement is already in place.
2. **Release `BACKEND.md` & `AGENTS.md` sync:** Phúc's `checks/pa4/phuc/review.md` and `BACKEND.md` accurately list pending Trung/Trọng domains under `Not done`; ready to merge Trọng's `checks/pa4/trong/backend-contribution.md` rows once Trung's remaining routes integrate.
