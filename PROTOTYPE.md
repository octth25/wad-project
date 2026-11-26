# ClubFlow — PA#2 Responsive Static Prototype (`PROTOTYPE.md`)

**Course:** CSC13008 — Web Application Development (24KTPM1)  
**Product:** ClubFlow — Single-Club Semester Recruitment Management (**Student Activities Board — SAB**, Campaign: **SAB Recruitment 2026**)  
**Branch:** `pa2`

---

## 1. Team

| Member | Full Name | Student ID / Git Author | Assigned PA#2 Scope |
| --- | --- | --- | --- |
| **Member 1** | Lê Đức Phúc | `24127107` (`ldphuc2432@clc.fitus.edu.vn`) | `index.html` (Screen 1 — Create Recruitment Campaign), shared design foundations in `styles.css`, `screenshots/index-*.png`, `checks/validator-index.*` |
| **Member 2** | Hoàng Quang Trung | `24127576` (`trungbg25102006@gmail.com`) | `review.html` (Screen 2 — Application Review), `.review-page` styles in `styles.css`, `PROTOTYPE.md`, `screenshots/review-*.png`, `checks/validator-review.*`, `checks/review-verification.md` |
| **Member 3** | Nguyễn Hải Trọng | `24127311` (`24127311@student.hcmus.edu.vn`) | `schedule.html` (Screen 3 — Interview Scheduling), `.schedule-page` styles in `styles.css`, `brief.md`, `AI-LOG.md`, `screenshots/schedule-*.png`, `checks/validator-schedule.*`, `checks/responsive-verification.md` |

---

## 2. How to open it

Open `index.html` directly in any modern browser (`open index.html`), or open `review.html` / `schedule.html` from the repository root.

- **No network connection is required**: all three pages (`index.html`, `review.html`, `schedule.html`), the shared stylesheet (`styles.css`), and all inline SVG icons are 100% self-contained local files with zero external CDN fonts, scripts, or icon libraries.
- **No build step or JavaScript required**: no `npm install`, React build, `dist/` bundle, API server, or database is needed. All three pages are designed and verified to be inspected with **JavaScript disabled** in Chrome DevTools at `360px`, `768px`, and `1280px`.

---

## 3. Screens

| File | ClubFlow Screen | What the Executive Does Here | Relative Links & Navigation Targets |
| --- | --- | --- | --- |
| `index.html` | **Screen 1 — Create Recruitment Campaign** | Configures the `SAB Recruitment 2026` campaign overview, host club (`Student Activities Board (SAB)`), opening/closing dates (`Oct 30, 2026` closing), candidate submission instructions (`PDF CV max 5 MB`, `motivation statement max 300 words`), and three department position cards (`Content Team Specialist` — quota `3`, `Event Operations Coordinator` — quota `5`, `Media & Visual Designer` — quota `2`). | • Brand link & active sidebar item (`Recruitment Campaigns`): `href="index.html"`<br>• Sidebar `Applications`: `href="review.html"`<br>• Sidebar `Interview Schedule`: `href="schedule.html"`<br>• Primary form submission (`<form id="campaign-form" action="review.html" method="get">` on `Publish Campaign` buttons): opens `review.html` |
| `review.html` | **Screen 2 — Application Review** | Reviews `8` submitted applications from `7` unique applicants (`3 Shortlisted`, `2 Rejected`, `3 Awaiting review`), inspects independent per-position screening statuses (e.g., `Nguyễn Gia Hân` has `CF26-001` `Shortlisted` for `Content Team Specialist` and `CF26-002` `Awaiting review` for `Event Operations Coordinator`), and reads the permanently visible detail panel (`#selected-application`) showing CV metadata (`Nguyen_Gia_Han_CV.pdf`, `1.8 MB`), motivation statement (`43 words / 300 max`), and Executive-only internal notes (`#internal-notes`). | • Top workflow nav & breadcrumb `1 Create Recruitment Campaign` / `Campaign`: `href="index.html"`<br>• Active workflow nav `2 Application Review`: `href="review.html"`<br>• Workflow nav `3 Interview Scheduling` & primary CTA `Continue to Interview Scheduling →`: `href="schedule.html"` |
| `schedule.html` | **Screen 3 — Interview Scheduling** | Reviews the `8` shortlisted candidates entering Stage 3 for the single campaign interview date (`Nov 5, 2026`, `20 min` common slot duration), inspects the `4` summary cards (`8` Shortlisted, `4` Scheduled/Proposed, `2` Conflicts, `2` Unassigned), resolves the `09:20–09:40` double-booking alert (`Nguyễn Thảo Vy` and `Room A (Media Lab)`), configures auto-scheduling parameters (`#target-date`, `#time-window`, `#slot-duration`, `#active-rooms`, `#assigned-panelists`), and inspects the 8-row schedule roster table inside `.table-scroll-wrapper`. | • Top nav & breadcrumb `1 Create Recruitment Campaign`: `href="index.html"`<br>• Top nav & breadcrumb `2 Application Review`: `href="review.html"`<br>• Active top nav `3 Interview Schedule`, parameters `<form action="schedule.html">`, and filter toolbar `<form action="schedule.html">`: `href="schedule.html"` |

---

## 4. Your design choices (How and why our pages differ from the reference screens)

We redesigned specific parts of the reference screens to satisfy every item in `docs/ClubFlow-final-project-brief.pdf` (including its **"Fix these"** list) and `AGENTS.md`:

1. **Fixed Screen 2's wrong top-bar title & hidden application list**:
   - The reference Screen 2 mistakenly displayed `"Create Recruitment Campaign · DRAFT MODE"` in its top bar and opened a slide-over drawer that covered most of the application table.
   - In `review.html`, the header displays `SAB Recruitment 2026 · Application Review` (`Applications: Oct 15–30, 2026 · Interviews: Nov 5, 2026`), and `.review-workspace` renders the 8-row application list (`.review-list-panel`) and the selected application detail panel (`<article class="review-detail-panel" id="selected-application">`) **simultaneously without JavaScript** — stacked vertically at `360px` and `768px`, and side-by-side in a 2-column grid (`minmax(0, 1.05fr) minmax(22rem, 0.95fr)`) at `1280px`.
2. **Fixed Screen 3's impossible timeline, broken footer math, fake conflict, and overlapping applicant/interviewer roles**:
   - The reference Screen 3 scheduled interviews on `Oct 27, 2026` (before applications closed on `Oct 30, 2026`), showed footer totals (`6 Proposed + 1 Conflict + 2 Unassigned = 9`) that did not match the 8 table rows, flagged a single row at `09:20` as a "conflict" without any colliding second row, and listed `Trần Gia Huy` and `Hoàng Thảo Vy` as both applicants and interviewers.
   - In `schedule.html`, interviews take place on `Nov 5, 2026` (after the `Oct 30, 2026` closing date); the 4 summary cards, the 8 `<tbody>` rows (`APP-101` to `APP-108`), and the `<tfoot>` summary all match `4 Proposed + 2 Conflict + 2 Unassigned = 8 Candidates`; the `09:20–09:40` conflict is an actual two-row collision (`APP-102` `Lê Thu Hà` and `APP-103` `Đặng Nguyễn Hoàng Phúc Huyền Trân` both assigned to interviewer `Nguyễn Thảo Vy` and `Room A (Media Lab)`); and the 3 panel interviewers (`Nguyễn Thảo Vy`, `Phạm Minh Đức`, `Võ Hoàng Nam`) are 100% distinct from the applicants.
3. **Removed all prohibited `"Verified"` claims and template footers across all 3 screens**:
   - Removed `"verified student credentials"`, `"Verified Student"`, `"100% verified"`, and `"Verified Attachments"`, as well as `"© 2025 ClubFlow"`, `"Privacy Policy"`, `"Terms of Service"`, and `"Support Center"` from all three screens, replacing them with internal SAB campaign workspace footers.
4. **Expanded `<input>` and `<select>` grid columns to prevent clipped form text across `360px`, `768px`, and `1280px`**:
   - In `index.html` (`.campaign-page`), `.position-fields` at `>= 48rem` (`768px` and `1280px`) gives `Role Title` a full-row span (`grid-column: 1 / -1`) above a 2-column row for `Department / Team` and `Vacancies Quota` so long titles (`"Event Operations Coordinator"`) never clip.
   - In `schedule.html` (`.schedule-page`), `#active-rooms` (`"All 3 Rooms (A, B, C)"`) and `#assigned-panelists` (`"All 3 Department Panelists"`) use concise `<option>` labels with the full room and panelist names displayed in wrapping `.form-helper` text below each control, while `.parameters-grid` stacks in 1 column at `360px`, uses 2 columns with `.form-field:last-child` spanning `1 / -1` at `768px`, and uses 3 columns with `.form-field:last-child` spanning 2 columns at `1280px` so zero `<select>` or `<input>` text is clipped at any width.

---

## 5. Not wired yet

Because PA#2 is a static HTML5 + plain CSS prototype evaluated with JavaScript disabled, controls that mutate state or lead outside the three core screens are represented statically and clearly labeled or disabled:

- **Screen 1 (`index.html`)**: Sidebar items outside the 3-screen flow (`Dashboard`, `Help & Support`) are non-link `<span>` elements (`class="nav-item nav-unwired"`). Topbar icon buttons (`Notifications`, `Help`), `Save as Draft`, `Preview Campaign`, `+ Add Position`, `Remove position` trash buttons, and `Back to Campaigns` are `<button type="button">` controls with explicit `title` / `aria-label` explanations that persistence is not wired in the static prototype.
- **Screen 2 (`review.html`)**: `Export CSV`, pagination buttons (`Previous`, `1`, `Next`), and screening decision buttons (`Reject`, `Shortlist Candidate`) use the native `disabled` attribute and are accompanied by visible static prototype notes (`#review-control-note`, `#review-action-note`). Search (`#application-search`), filters (`#status-filter`, `#position-filter`), and sort (`#application-sort`) are native form controls without JavaScript filtering handlers. CV preview/download for `Nguyen_Gia_Han_CV.pdf` is explicitly noted as unavailable in the static prototype rather than using a broken download link.
- **Screen 3 (`schedule.html`)**: `Export Timetable`, `Approve & Confirm Schedule` (guarded by `#confirm-guard-note` until all conflicts and unassigned slots are resolved), `Resolve Conflict`, `Regenerate Schedule`, `Save Changes`, and per-row table actions (`Edit`, `Resolve`, `+ Assign Slot`) are `<button type="button">` controls explained by `.prototype-note`.

---

## 6. CSS

All three screens share a single plain CSS stylesheet at repository root: `styles.css` (zero CSS frameworks, zero inline `style="..."` attributes, zero `!important` declarations).

- **Architecture & Page Scoping**:
  - `:root` defines shared color, border, typography, radius, and spacing tokens (`styles.css` lines 1–42).
  - `.review-page` scopes Screen 2 rules (`styles.css` lines 44–215).
  - `@scope (body.campaign-page)` scopes Screen 1 rules (`styles.css` lines 216–383).
  - `.schedule-page` scopes Screen 3 rules (`styles.css` lines 388–552).
- **Strict Spacing Scale (`:root`)**:
  - `--space-1: 0.25rem` (`4px`)
  - `--space-2: 0.5rem` (`8px`)
  - `--space-3: 0.75rem` (`12px`)
  - `--space-4: 1rem` (`16px`)
  - `--space-6: 1.5rem` (`24px`)
  - `--space-8: 2rem` (`32px`)
  - `--space-12: 3rem` (`48px`)
- **Mobile-First Responsive Breakpoints**:
  - **Base (`360px` phone)**: single-column forms, stacked cards, `min-height: 44px` on all standalone `<button>` and `<a href>` tap targets, `1rem` (`16px`) body text, clean text wrapping (`overflow-wrap: anywhere` / `min-width: 0`) for long Vietnamese names (`Đặng Nguyễn Hoàng Phúc Huyền Trân`), and horizontal scrolling isolated strictly inside `.table-wrapper.table-scroll-wrapper { overflow-x: auto; }` on `schedule.html`.
  - **Tablet (`@media (min-width: 48rem)` / `768px`)**: 2-column summary and form grids with full-row spans (`grid-column: 1 / -1`) on long inputs and `<select>` controls.
  - **Laptop (`@media (min-width: 80rem)` / `1280px`)**: persistent left sidebar + 2-column form grids on `index.html`, side-by-side master-detail workspace on `review.html`, and 4-column summary cards + 3-column scheduling parameters grid on `schedule.html`.
- **Verification Evidence in Repository**:
  - Full-page JavaScript-disabled screenshots at `deviceScaleFactor: 1`: `screenshots/index-360.png`, `screenshots/index-768.png`, `screenshots/index-1280.png`, `screenshots/review-360.png`, `screenshots/review-768.png`, `screenshots/review-1280.png`, `screenshots/schedule-360.png`, `screenshots/schedule-768.png`, `screenshots/schedule-1280.png`.
  - W3C Nu HTML Checker (`0 errors, 0 warnings`) & responsive Console checks: `checks/responsive-verification.md`, `checks/review-verification.md`, `checks/validator-index.txt`/`.png`, `checks/validator-review.txt`/`.png`, `checks/validator-schedule.txt`/`.png`.
