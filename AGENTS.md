# ClubFlow — Agent Instructions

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
- Member 1: `index.html`, project rules, and shared design foundations.
- Member 2: `review.html`, `PROTOTYPE.md`, and their reference/test evidence.
- Member 3: `schedule.html` and the agreed consolidated hand-in materials.
- Reuse shared `:root` tokens. Append Review styles in a labelled section of `styles.css`, scoped to `.review-page` or review-prefixed classes. Preserve teammates' selectors and files.
- Use branch `Trung` for this user's changes, inspect existing local/remote work, and open or update a PR into `main`. Do not force-push or merge automatically. Commits must reflect real work; do not fabricate responsive-fix commits or evidence.
- Work in the existing checkout; do not create a Git worktree unless explicitly requested. Never commit secrets, `.env`, node_modules, private CVs, or local databases.

## Preview and Hand-in
Open root `review.html` directly in a browser, or optionally serve the static project locally. No npm installation, React build, Prisma migration, or `dist/` is required for this static deliverable.

`PROTOTYPE.md` must describe the actual root paths `index.html`, `review.html`, and `schedule.html`, how to open them, the fictional dataset, static controls, changes from the reference screens, and known limitations. Mark missing/unimplemented screens honestly. Keep reference images in `docs/pa1/` distinct from implementation screenshots.

Member 2's evidence uses `screenshots/review-360.png`, `screenshots/review-768.png`, and `screenshots/review-1280.png` when those images have actually been captured; record checks in `checks/`. Follow the current assignment/rubric for final packaging. Do not treat an earlier AI conversation's claims about grading, deadlines, or ZIP contents as verified requirements.
