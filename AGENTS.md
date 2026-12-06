# ClubFlow — Agent Instructions

## PA#4 Express application

- Use the PA4 team plan, product brief and current `docs/api/`. The grading backend is `server/` on Node 22.12+ and PostgreSQL 17. Preserve the PA2 root prototype, the PA3 mock and `apps/web` and `apps/api`. Keep the client on relative `/api` requests through the Vite proxy.
- Keep the established endpoint and response shapes. Commit contract changes and executable failing regressions before implementing behavior. Keep owner boundaries, record the real prompts in `brief.md`, and link actual commands and results in `AI-LOG.md` and `checks/pa4/`.
- Use `server/.env.example` to configure a dedicated local demo database and private upload directory. Require a real `JWT_SECRET` and verify JWT signature, expiry, role and domain ownership at the API boundary. Use parameterized SQL, bounded request bodies and the shared error serializer. Keep internal screening notes out of Applicant and Interviewer responses.
- Keep ordered migrations and the migration ledger. `npm run seed` explicitly resets the configured ClubFlow demo schema and its registered CVs to the selected profile. Stop Express before running it and use a dedicated database and upload directory. `npm start` preserves persisted data and starts the API without resetting anything. Register new marking-domain tables in `server/db/reset-demo.mjs` along with their migration and seed contribution, and keep unregistered tables and files outside the reset.
- For shared writes, acquire the campaign lock first and preserve the PA4 rule checks inside the same transaction. For grading, the standard seed starts with A01/A02/A03 and the next application is A04. Keep the reset tests distinct from restart-without-seed persistence tests.
- For final checks, run `npm ci --ignore-scripts` in `server/` and `client/`, run both test suites using an isolated test database, rebuild `client/dist/` and run Chromium against built React and real Express. Run the original contract checker on each fresh seeded resource and once in aggregate. Record actual FAIL and NOT RUN results, their first failing endpoint or prerequisite, and the execution environment.
- Package the actual repo with `.git`, source, lockfiles, `.env.example`, reports and rebuilt `client/dist/`. Exclude local env files, credentials, dependency directories, database files and runtime uploads. Extract the candidate to a separate directory and verify install, startup, reset/restart, tests, contract replay and browser behavior there. Use the PA4 submission name only once the team has agreed the final self-assessment score.

### Server Never List

- **Never commit `.env`** (or any real secrets, database credentials, API keys, or private keys).
- **Never use `cors()` with no options** (do not emit wildcard or reflected `Access-Control-Allow-Origin` headers; rely on the same-origin `/api` proxy or an explicitly configured origin allowlist).
- **Never build a SQL query from concatenated or interpolated request strings** (always pass user values through parameterized `$1..$n` placeholders and map any dynamic identifiers/sort columns from strict allowlists).
- **Never edit a test to make code pass** (preserve committed red-test assertions unchanged; if an approved contract change requires updating expectations, update the contract and record the reason in `## Changes` and `AI-LOG.md` first).

## PA#3 Application

- Use the ClubFlow final project brief and the PA#3 rubric for the Visitor, Executive, Applicant and Interviewer flow C1–C11. The PA#2 rules below apply to the root prototype. Preserve the root HTML/CSS and the existing `apps/web` and `apps/api` scaffold.
- Put the React/Vite app in `client/`. Use JavaScript, BrowserRouter and locally bundled plain CSS. Configure the development and preview proxies for relative `/api` requests. Keep the app usable without external network assets.
- Define the HTTP contract in `docs/api/` and commit it first. Implement and check the dependency-free Node mock next. Commit client consumers after the relevant contract and mock. Record contract and mock changes in each affected resource's `## Changes` and shared changes in the API README.
- Do not edit `docs/api/` or `mock/` while implementing client screens. If a required endpoint or response field is missing from the contract, stop work on the affected integration and report the gap to the contract owner.
- Keep domain data in `mock/data/`. Do not hard-code fixture data or fallback records in React. Use one auth context and a shared API client. Enforce roles and record ownership at the mock boundary. Use fictional accounts and CVs.
- Support the complete flow in one normal mock session. Only shortlisted applications enter scheduling. Confirmation requires closed applications, completed screening and valid assignments without overlaps, then locks configuration, screening and scheduling. Keep assessments and published outcomes separate.
- Never call undocumented endpoints, hard-code absolute localhost API URLs in client code, expose notes to Applicants or Interviewers, or claim checks that were not performed.
- In Chromium with JavaScript enabled, check direct routes, role guards, reload and Back. Verify all four mock modes and error recovery. Check the three viewport widths below, rendered HTML in Nu and the Accessibility tree. Preserve semantic landmarks, visible labels, 44px standalone targets at 360px and readable list/drawer layout. Record actual results and evidence under `checks/pa3/` and `screenshots/pa3/`.
- Work on a member branch based on `pa3`, with review and integration into `pa3`. Keep PA#3 contract, mock and client commits separate. Preserve truthful authorship and record real prompts/checks in `brief.md` and `AI-LOG.md`.

## PA#2 Static Prototype

## Product Source & Scope
Use `docs/ClubFlow-final-project-brief.pdf` as the product specification. It describes a single-club semester application with pre-created accounts for Executives, Applicants, and Interviewers. Public visitors may browse published campaigns; only signed-in Applicants can apply.

For PA#2, build the three screens of the Executive main flow in this exact order:
1. `index.html` — Create Recruitment Campaign
2. `review.html` — Application Review
3. `schedule.html` — Interview Scheduling

Do not add multiple clubs, simultaneous campaigns, self-service account creation/recovery, university verification/SSO, dynamic room booking, AI screening, or unrelated member-management features.

## PA#2 Technology Decision
The team has chosen static HTML5 and plain CSS for PA#2. The lecturer allows React, but permission to use it does not change this team decision. Choose the layout, content, and colours freely while satisfying the brief and its Fix these list; the reference screens are not a pixel-perfect target.

Do not introduce React, JSX, TypeScript rendering, Vite entry points, JavaScript handlers, localStorage, API calls, or database dependencies into the three PA#2 pages. The existing `apps/web` and `apps/api` scaffold is separate future-project work; leave it intact unless explicitly asked to change it.

## Stack & Structure
- **Files at repository root**: `index.html`, `review.html`, `schedule.html`, and shared stylesheet `styles.css`.
- **Styling**: Plain CSS (`styles.css`) using CSS custom properties (`:root`) for colors, typography, and a strict spacing scale (`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`, `3rem`).
- **Responsive & Mobile-First**: Base CSS targets `360px` (phone), scaling up via `@media (min-width: 768px)` (tablet) and `@media (min-width: 1280px)` (laptop).
- **No JavaScript Dependency**: The static prototype must remain readable with JavaScript disabled, as required by the selected team approach and the brief’s static layout constraints. All content, application drawers, and schedule rows must be visible in static HTML without requiring clicks or scripts.

## Domain & Shared Data Rules
- **Consistent Campaign & Timeline**: All three screens represent the same campaign ("SAB Recruitment 2026" hosted by "Student Activities Board — SAB") with a unified timeline:
  - Application Opening Date: `Oct 15, 2026`
  - Application Closing Date: `Oct 30, 2026`
  - Interview Date: `Nov 5, 2026`
- **Campaign & Applications**: A campaign has organizational departments and positions with quotas. A student can apply to multiple positions in one campaign (one distinct application per position). CV uploads are PDF (max 5 MB) and motivation statements are max 300 words.
- **CV Screening (Screen 2)**: Applications have independent CV-screening decisions (`Shortlisted` or `Rejected`). Shortlisted means eligible for interview scheduling, never final acceptance. Internal screening notes are visible only to the Executive. Both the application list and the open application drawer must remain readable side-by-side or stacked at every viewport width.
- **Interview Scheduling (Screen 3)**: Only Shortlisted applications enter scheduling, using one interview date and a common slot duration (`15`, `20`, or `30` minutes). Every row requires a qualified interviewer, mutual availability, and an available room.
- **Math, Conflicts & Roles**: Summary card counts and table footer totals on Screen 3 must match the exact number of rows and statuses (`Proposed`, `Conflict`, `Unassigned`) in the table. Conflict alerts must reflect actual overlapping rows in the table (same time slot and shared interviewer, room, or applicant). Unassigned applications must display a clear reason. Applicants and Interviewers must be completely distinct people.
- **Text Wrapping Test**: Include at least one realistic long Vietnamese name or position title on each page to verify clean text wrapping at `360px`.

## Never List (Strict Constraints)
- **NEVER rely on JavaScript** for rendering data, opening drawers, or navigating between pages.
- **NEVER use root-relative links, folder links, or dead links** on the main flow: use `href="index.html"`, `href="review.html"`, `href="schedule.html"` (or `<form action="...">`). Never use `/review.html`, `href="#"`, or `<button onclick="...">` to change pages.
- **NEVER use `!important`** in custom CSS or arbitrary magic spacing numbers outside the defined spacing scale.
- **NEVER cause horizontal page scroll or hide overflow**: do not use fixed pixel widths that overflow `360px`, and never apply `overflow-x: hidden` to `html`, `body`, or main layout containers. Data tables may scroll horizontally only inside their own `.table-wrapper { overflow-x: auto; }` container.
- **NEVER create small tap targets or low-contrast text**: every standalone `<button>` and `<a href>` must have `min-height: 44px` at `360px`. Body text must be at least `16px` (`1rem`), and all text/buttons must pass a `4.5:1` contrast ratio.
- **NEVER violate semantic HTML**: use `<header>`, `<nav>`, `<main>`, and `<footer>`; include exactly one `<h1>` per page with no skipped heading levels (`h1` -> `h2` -> `h3`); provide a visible `<label for="...">` for every `<input>`, `<select>`, and `<textarea>`; and include `alt` on every `<img>`.
- **NEVER include prohibited content from the "Fix these" list**:
  - Do not use "Verified", "Verified Student", "100% verified", or "Verified Attachments".
  - Do not include template footer text ("© 2025 ClubFlow", "Privacy Policy", "Terms of Service", "Support Center").

## Verification Checklist Before Commit
1. Disable JavaScript in DevTools and check `360px`, `768px`, and `1280px` viewports.
2. Run `document.documentElement.scrollWidth > document.documentElement.clientWidth` in Console (must return `false` at all three widths).
3. Run `[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth)` (must return `[]`, excluding elements inside a table's scrolling wrapper).
4. Validate each HTML file at `validator.w3.org/nu` via File Upload and resolve reported HTML errors; inspect the DevTools Accessibility tree. Report the actual validator and results. Never claim a validation, screenshot, or browser check that was not performed.


## Static Prototype Behavior
- Distinguish the full product's behavior from what the static pages demonstrate. Native links, inputs, and accessible HTML disclosure elements can work without JavaScript. Filtering, sorting, pagination, CSV generation, saving notes, screening decisions, and scheduling updates are represented states unless a real HTML-only mechanism or prepared static asset exists.
- Keep a selected application detail panel visible by default so both it and the list can be inspected without scripts. Nonfunctional actions should be clearly identified as prototype-only or disabled with an explanation. Do not pretend that clicking a static control saves data or changes application status.
- Use a coherent fictional dataset across pages. Provide at least one shortlisted application in the example that links to scheduling. Only shortlisted examples appear in scheduling. Maintain separate application IDs for a person applying to multiple positions. Do not invent applications as a side effect of navigating from Campaign to Review.
- Represent the product's confirmation guard correctly: applications must be closed, every application reviewed, and every shortlisted application assigned without conflicts. A confirmed example is read-only. Final results and interview assessments belong to later product work, not the PA#2 Executive flow.
- Use safe fictional CV assets if supplied; report missing files instead of inventing download targets. Internal notes belong only to the Executive view.

## Team Ownership and Git Workflow
- **Member 1**: `index.html` (Create Recruitment Campaign), project rules, shared design foundations, and `index-*` screenshots/checks.
- **Member 2**: `review.html` (Application Review), `PROTOTYPE.md`, and `review-*` screenshots/checks.
- **Member 3**: `schedule.html` (Interview Scheduling), consolidated hand-in materials (`brief.md`, `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`), and `schedule-*` screenshots/checks.
- **Shared CSS Scoping**: Reuse shared `:root` tokens and common layout/component classes in `styles.css`. Append page-specific styles in clearly labelled sections of `styles.css`, scoped to `.campaign-page`, `.review-page`, or `.schedule-page` (or page-prefixed classes) so teammates' styles never collide. Preserve teammates' selectors and files.
- **Git & Branches**: Each member works on their own feature/member branch (e.g., `Trung`, `Trong`, etc.) or pulls the latest `main` before committing under their own configured `user.name` and `@student.hcmus.edu.vn` email, then opens/merges a PR into `main`. Do not force-push or overwrite teammates' work. Commits must reflect real work (rules file -> page implementation -> responsive/validation fixes).
- Work in the existing checkout; do not create a Git worktree unless explicitly requested. Never commit secrets, `.env`, `node_modules`, private CVs, or local databases.

## Preview and Hand-in
Open root `index.html`, `review.html`, and `schedule.html` directly in a browser with JavaScript disabled (or via a local static server). No npm installation, React build, Prisma migration, or `dist/` is required for this static deliverable.

`PROTOTYPE.md` must contain the 6 required rubric sections:
1. **Team**: Full name and student ID of every member.
2. **How to open it**: `"open index.html"` and state that no network connection is required.
3. **Screens**: One row per page (`index.html`, `review.html`, `schedule.html`), the ClubFlow screen it comes from, what the user does there, and which page each of its links opens.
4. **Your design choices**: Main ways the pages differ from the brief's reference screens, and why.
5. **Not wired yet**: Controls that lead outside the three screens (e.g., search, settings, log out, export) left for later milestones.
6. **CSS**: Plain CSS (`styles.css`), the spacing scale, and the breakpoints (`360px`, `768px`, `1280px`).

Evidence directories at the repository root:
- `screenshots/`: Full-page screenshots with JavaScript disabled for all 3 pages at 3 widths (`index-360.png`, `index-768.png`, `index-1280.png`, `review-360.png`, `review-768.png`, `review-1280.png`, `schedule-360.png`, `schedule-768.png`, `schedule-1280.png`). Keep reference images in `docs/` distinct from `screenshots/`.
- `checks/`: W3C Nu HTML Checker results by File Upload (`0 errors`) for each page (`validator-index.png`/`.txt`, `validator-review.png`/`.txt`, `validator-schedule.png`/`.txt`).
