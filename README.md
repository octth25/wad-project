# ClubFlow — SAB Recruitment 2026

Club recruitment management for campaign setup, application screening, interview scheduling, and results. The product specification is in [docs/ClubFlow-final-project-brief.pdf](docs/ClubFlow-final-project-brief.pdf); contributor rules and invariants are in [AGENTS.md](AGENTS.md).

## Repository Architecture (PA#2–PA#5 Final Build)

- **Backend (`server/`):** Express 5 + PostgreSQL 17 API with ordered SQL migrations, transactional demo seeding, JWT authentication, and private CV upload storage. See [BACKEND.md](BACKEND.md) for local setup, `.env` variables, migrations, seeding, and verification.
- **Frontend (`client/`) & Contract Mock (`mock/`):** React + Vite application (`BrowserRouter`, plain CSS, `/api` proxy) and dependency-free Node HTTP mock backed by [docs/api/README.md](docs/api/README.md). See [FRONTEND.md](FRONTEND.md) for routes, walkthroughs, and client checks.
- **Preserved PA#2 Static Prototype & Scaffold:** Static HTML5 + plain CSS prototype at the repository root (`index.html`, `review.html`, `schedule.html`, `styles.css` — see [PROTOTYPE.md](PROTOTYPE.md)) and the preserved initial workspace scaffold in `apps/`.
- **Engineering Harness & Quality Gates:** Complete rules timeline, self-review incidents, human gates, and CI evidence are documented in [HARNESS.md](HARNESS.md) and [SELF_ASSESSMENT_REPORT.md](SELF_ASSESSMENT_REPORT.md).

## Root Quality Gates

Run all three required gates from the repository root (mirrored on every push in [.github/workflows/ci.yml](.github/workflows/ci.yml)):

```sh
npm run format:check
npm run lint
npm run test:all
```

- `npm run test:all` requires an isolated PostgreSQL 17 `TEST_DATABASE_URL` (see [HARNESS.md](HARNESS.md#3-how-to-run-them) and root [.env.example](.env.example)).
