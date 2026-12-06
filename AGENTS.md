# ClubFlow — Agent Instructions

## PA#5 Harness & Final Build

Run all three required gates from the repository root (mirrored verbatim from `HARNESS.md`):

- `npm run format:check` — Prettier check over maintained JS/JSX/MJS/JSON/YAML/handoff Markdown (`client/`, `server/`, `mock/`, `scripts/`, `.github/workflows/`, `BACKEND.md`, `FRONTEND.md`, root configs).
- `npm run lint` — ESLint across `client/`, `mock/`, `server/`, `scripts/`, and `eslint.config.mjs` with `--max-warnings=0`.
- `npm run test:all` — Combined `node --test` runner (`scripts/test-all.mjs`) for client, mock, and PA#4 Express/PostgreSQL 17 suites; requires an isolated `TEST_DATABASE_URL`.

`.github/workflows/ci.yml` runs the same three commands (`npm run format:check`, `npm run lint`, `npm run test:all`) on every push and pull request to `main`. Use `npm ci --ignore-scripts` in the root, `client/`, and `server/` for fresh-copy installs, and record actual gate outputs and human approvals in `HARNESS.md`, `AI-LOG.md`, and `checks/`.

## PA#4 Express application

- Implement the grading backend in `server/` on Node `22.12+` and PostgreSQL `17`, keeping `docs/api/` endpoint/response shapes, contract-first failing regressions, and relative `/api` Vite proxy calls.
- Configure local runs from `server/.env.example` with a dedicated demo DB and private `UPLOAD_DIR`. Require a nonblank `JWT_SECRET`, verify JWT signature, expiry, role, and domain ownership at the API boundary, use parameterized SQL, bounded bodies, and the shared error serializer, and keep internal screening notes out of Applicant and Interviewer responses.
- Keep ordered migrations and the migration ledger. `npm run seed` transactionally resets ClubFlow domain rows and registered CVs (stop Express first; standard seed starts with `A01`–`A03` and next `A04`), whereas `npm start` preserves persisted data. Register new domain tables in `server/db/reset-demo.mjs`, acquire the campaign lock first on shared writes, and keep reset tests separate from restart-persistence tests.
- For release verification, run the three root gates with an isolated `TEST_DATABASE_URL`, rebuild `client/dist/`, run Chromium against built React and Express, and replay `tools/contract-check.mjs`. Package `.git`, source, lockfiles, `.env.example`, reports, and `client/dist/`—never `.env`, `node_modules`, `.local/`, or runtime uploads.

### Never List

- **Never commit `.env`** (or any real secrets, database credentials, API keys, or private keys).
- **Never use `cors()` with no options** (do not emit wildcard or reflected `Access-Control-Allow-Origin` headers; rely on the same-origin `/api` proxy or an explicit allowlist).
- **Never build a SQL query from concatenated or interpolated request strings** (pass user values through `$1..$n` placeholders and strict allowlists).
- **Never edit a test to make code pass** (preserve committed red-test assertions unchanged; if an approved contract change requires updating expectations, update `docs/api/` and `AI-LOG.md` first).
- **Never change the database schema outside an ordered migration in `server/db/migrations/`.**
- **Never put a real student's CV or personal data in a prompt, test, or seed data.**

## PA#3 Application

- Preserve `client/` (JavaScript, `BrowserRouter`, locally bundled plain CSS, no external network assets), `mock/`, `docs/api/`, and legacy `apps/web` and `apps/api`.
- Follow contract-first order (`docs/api/` → `mock/` → `client/`); do not edit `docs/api/` or `mock/` while implementing client screens.
- Keep domain data in `mock/data/`, use one `AuthContext` and shared API client, enforce roles and ownership at the boundary, enforce the confirmation lock, and keep assessments separate from published outcomes. Never call undocumented endpoints, hardcode absolute `localhost` URLs in `client/`, or claim unperformed checks.

## PA#2 Static Prototype (Preserved)

- Preserve root `index.html`, `review.html`, `schedule.html`, `styles.css`, `PROTOTYPE.md`, `screenshots/`, and `checks/` intact without introducing JS dependencies or build steps.
- Maintain static HTML5 + plain CSS (`:root` spacing scale, `360px`/`768px`/`1280px` breakpoints, page-scoped `.campaign-page`/`.review-page`/`.schedule-page` selectors), zero horizontal overflow at `360px`, `44px` standalone tap targets, `16px`+ body text, semantic landmarks, single `<h1>`, visible `<label for>`, and no `!important`, `"Verified"` claims, or template footer copy.
- Keep the unified `SAB Recruitment 2026` timeline (`Oct 15`, `Oct 30`, `Nov 5, 2026`), PDF 5 MB / 300-word limits, independent CV screening, and conflict-free shortlisted scheduling.
