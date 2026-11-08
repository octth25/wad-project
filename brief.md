# PA#2 Prompt Brief (`brief.md`)

Below are the prompts given to the coding assistant in chronological order across the three screens of the **ClubFlow — SAB Recruitment 2026** Executive workflow (`index.html` → `review.html` → `schedule.html`), alongside the root rules file `AGENTS.md`.

---

## Screen 1 — `index.html` (Create Recruitment Campaign — Member 1: Phúc)

### Prompt 1 (Screen 1 Structure, Form Controls & Department Position Cards — Commit `c4378db`)

```text
Read `AGENTS.md` and `docs/ClubFlow-final-project-brief.pdf` first and strictly follow all project stack rules, spacing scale (`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`, `3rem`), mobile-first breakpoints (`360px` base, `@media (min-width: 768px)`, `@media (min-width: 1280px)`), semantic HTML rules, and the Never List.

Build Screen 1: `index.html` (Create Recruitment Campaign) and its styles in root `styles.css` (plain CSS, scoped under `<body class="campaign-page">`, zero `!important`, no fixed pixel widths that overflow `360px`, no `overflow-x: hidden` on `html`/`body`/layout wrappers, and zero JavaScript or external framework dependencies):

1. **Landmarks, Topbar & Sidebar Navigation (`<header>`, `<aside>`, `<nav>`, `<main>`, `<footer>`)**:
   - Include a self-contained inline `<svg class="svg-sprite" aria-hidden="true">` icon sprite so no external icon library or font CDN is loaded.
   - `<header class="topbar">` with `Create Recruitment Campaign` heading text, `DRAFT MODE` badge, prototype icon `<button type="button">` controls, and signed-in user `Minh Anh (Club President)`.
   - `<nav class="main-navigation" aria-label="Main navigation">` using relative file links only: `href="index.html"` (Recruitment Campaigns — active with `aria-current="page"`), `href="review.html"` (Applications), and `href="schedule.html"` (Interview Schedule). Controls outside the 3-screen flow (`Dashboard`, `Help & Support`) must be static `<span>` elements rather than dead `href="#"` links.
2. **Workflow State Bar, Breadcrumb & Hero Section (`<h1>`)**:
   - Workflow state card (`Draft Configuration Mode`, Step 1 `Campaign Builder` -> Step 2 `Published Campaign`) and breadcrumb (`Dashboard › Recruitment Campaigns › New Campaign`).
   - Hero section with `DRAFT` and `Student Activities Board (SAB)` badges, the single `<h1>Create Recruitment Campaign</h1>` on the page (no skipped heading levels: `h1` -> `h2` -> `h3`), secondary `<button type="button">` actions (`Save as Draft`, `Preview Campaign`), and primary submit button `<button class="btn btn-primary" type="submit" form="campaign-form">Publish Campaign</button>` that submits `<form id="campaign-form" action="review.html" method="get">`.
3. **Section 1 — `<h2>1. Campaign Overview & Timeline</h2>`**:
   - Provide an explicit visible `<label for="...">` for every `<input>` and `<textarea>`:
     - `Campaign Name` (`#campaign-name`, value `SAB Recruitment 2026`)
     - `Host Club / Organization` (`#host-club`, value `Student Activities Board (SAB)`)
     - `Campaign Description & Pitch` (`#campaign-description`)
     - `Application Opening Date` (`#application-opening`) and `Application Closing Date` (`#application-closing`, value `10/30/2026`)
     - `Application Submission Instructions for Candidates` (`#submission-instructions`: motivation statement max 300 words and updated CV in PDF format max 5 MB — do NOT include `"verified student credentials"` or any `"Verified"` text from the brief's "Fix these" list).
4. **Section 2 — `<h2>2. Recruitment Departments & Positions</h2>`**:
   - Include `<button type="button" class="btn btn-soft">Add Position</button>` and 3 `<article class="position-card">` blocks with `<h3>` headings and visible `<label for="...">` fields (`Role Title`, `Department / Team`, `Vacancies Quota`, `Role Description`, `Requirements & Skills`), including a realistic long text description to test wrapping at `360px`:
     - `<h3>Content Team</h3>`: `Content Team Specialist`, `Media & Communications`, quota `3`.
     - `<h3>Event Operations</h3>`: `Event Operations Coordinator`, `Logistics & Planning`, quota `5`.
     - `<h3>Design & Media</h3>`: `Media & Visual Designer`, `Creative Arts`, quota `2`.
5. **Bottom Action Bar & Internal Footer (`<footer>`)**:
   - Bottom action card (`Back to Campaigns`, `Save as Draft`, `Publish Campaign`) and `<footer class="page-footer">` (`ClubFlow · Recruitment Campaign Builder · Static responsive prototype · PA#2`). Do NOT include `"© 2025 ClubFlow"`, `"Privacy Policy"`, `"Terms of Service"`, or `"Support Center"`.
```

### Prompt 2 (Shared `styles.css` Integration & Cross-Screen Scoping Fix — Commit `79d790c`)

```text
Review `index.html`, `review.html`, `schedule.html`, and the combined root `styles.css` to fix any cross-screen styling issues after merging teammates' branches:
1. Preserve all shared `:root` tokens and keep page-specific styles scoped under `.campaign-page`, `.review-page`, and `.schedule-page` in `styles.css` so no selector collides across the three screens.
2. Add `class="campaign-page"` to `<body>` in `index.html`, fix the closing `</body>` tag placement, correct the `.campaign-page` selector scoping in `styles.css`, and restore the `.schedule-page` section so all three screens render accurately with JavaScript disabled.
```

### Prompt 3 (Screen 1 Verification at 3 Widths, W3C Checker & Accessibility Pane — Commit `bf47574`)

```text
Check `index.html` and `styles.css` against all PA#2 completion checks with JavaScript disabled:
1. Open `index.html` in Chrome DevTools at `360px`, `768px`, and `1280px` with JavaScript turned off.
2. Run both horizontal overflow checks in the Console at all three widths:
   - `document.documentElement.scrollWidth > document.documentElement.clientWidth` (must return `false`)
   - `[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth)` (must return `[]`)
3. Verify that all standalone `<button>` and `<a href>` elements have `min-height: 44px` at `360px`, body text is `>= 16px` (`1rem`), and text/buttons pass `>= 4.5:1` contrast in the DevTools colour picker.
4. Validate `index.html` at `validator.w3.org/nu` via File Upload (`0 errors`), inspect `DevTools → Elements → Accessibility` for landmark and label semantics, and capture full-page screenshots (`screenshots/index-360.png`, `screenshots/index-768.png`, `screenshots/index-1280.png`).
```

---

## Screen 2 — `review.html` (Application Review — Member 2: Trung)

### Prompt 1 (Screen 2 Static Application Review & `.review-page` Scoped CSS — Commit `4527b0a`)

```text
Read `AGENTS.md` and `docs/ClubFlow-final-project-brief.pdf`. Build Screen 2: `review.html` (Application Review) and its scoped styles under `.review-page` in root `styles.css` using static HTML5 and plain CSS (mobile-first for `360px`, `768px`, and `1280px`, strict spacing scale `0.25rem` to `3rem`, no fixed widths, no `overflow-x: hidden` on page wrappers, `min-height: 44px` on standalone buttons and links, `>= 16px` body text, `>= 4.5:1` contrast, zero `!important`, and zero JavaScript):

1. **Header & Workflow Navigation (`<header>`, `<nav>`)**:
   - Fix the reference screen's wrong top-bar title (`Create Recruitment Campaign · DRAFT MODE`) by showing `SAB Recruitment 2026 · Application Review` for `Student Activities Board — SAB`, with unified campaign dates (`Applications: Oct 15–30, 2026 · Interviews: Nov 5, 2026`) and signed-in user `Minh Anh · SAB Executive`.
   - `<nav class="review-workflow-nav" aria-label="Recruitment workflow">` using relative links only: `href="index.html"` (`1 Create Recruitment Campaign`), `href="review.html"` (`2 Application Review`, active with `aria-current="page"`), and `href="schedule.html"` (`3 Interview Scheduling`).
2. **Page Heading & Primary Workflow Link (`<h1>`)**:
   - Breadcrumb (`<a href="index.html">Campaign</a> › Application Review`), eyebrow `STAGE 2 OF 3 · CV SCREENING`, single `<h1>Application Review</h1>`, subtitle explaining that a screening decision applies only to the selected position, and primary workflow link `<a class="review-primary-link" href="schedule.html">Continue to Interview Scheduling →</a>`.
3. **Application & Applicant Statistics**:
   - Display 5 summary cards: `Applications` (`8`), `Unique applicants` (`7` — one applicant applied to two positions), `Shortlisted` (`3`), `Rejected` (`2`), and `Awaiting review` (`3`).
4. **Master-Detail Workspace (`.review-workspace` — List + Permanently Open Detail Drawer)**:
   - Fix the reference screen's drawer-covering-list bug: keep both `.review-list-panel` and `<article class="review-detail-panel" id="selected-application">` simultaneously visible and readable at every width with JavaScript disabled (stacked at `360px` and `768px`, side-by-side at `1280px`).
   - **Application List Panel (`.review-list-panel`)**:
     - `<h2>Applications</h2>` (`8 records · 7 applicants`), disabled `<button type="button" disabled>Export CSV</button>`, and static prototype explanation (`#review-control-note`).
     - Toolbar with explicit visible `<label for="...">` on every input and select: `#application-search` (`Search applications`), `#status-filter` (`Status`), `#position-filter` (`Position`: `Content Team Specialist`, `Event Operations Coordinator`, `Media & Visual Designer`), and `#application-sort` (`Sort by`).
     - 8 application rows (`CF26-001` to `CF26-008` with `<h3>` applicant names) showing independent screening decisions for a student applying to multiple positions (`Nguyễn Gia Hân`: `CF26-001` for `Content Team Specialist` marked `Shortlisted`, and `CF26-002` for `Event Operations Coordinator` marked `Awaiting review`), plus static pagination (`Page 1 of 1 · 8 applications`).
   - **Selected Application Detail Panel (`#selected-application`)**:
     - `<h2>CF26-001</h2>` (`Shortlisted`), `<h3>Nguyễn Gia Hân</h3>` (`Content Team Specialist · Media & Communications`), `<dl class="review-applicant-facts">` (`Email`, `Student ID: 2610457`, `Submitted: Oct 22, 2026 · 10:42 AM`, `Application: CF26-001`).
     - `<h3>CV information</h3>`: `Nguyen_Gia_Han_CV.pdf` (`1.8 MB · Uploaded Oct 22, 2026`) with a clear static prototype note that CV preview/download are unavailable (no fake download links and no `"Verified Student"`, `"100% verified"`, or `"Verified Attachments"` text).
     - `<h3>Motivation statement</h3>` (`43 words · Maximum 300 words`).
     - `<h3>Internal screening notes</h3>` (`Executive only` badge, visible `<label for="internal-notes">`, `<textarea id="internal-notes" readonly>`, private to Executives).
     - Disabled illustrative decision buttons (`Reject`, `Shortlist Candidate`) with `#review-action-note`, and clean internal `<footer class="review-footer">` without template footer text.
```

### Prompt 2 (Screen 2 W3C Nu HTML Checker, Accessibility Tree & 3-Width Browser Check — Commit `4527b0a`)

```text
Validate `review.html` and verify its rendered layout at `360px`, `768px`, and `1280px` with JavaScript disabled:
1. Run `review.html` through the W3C Nu HTML Checker (`validator.w3.org/nu`) and resolve all errors and warnings (replace `<article>` with `<div class="review-stat-card">` on the 5 statistic cards to resolve `"Article lacks heading"` warnings) so the validator reports `0 errors` and `0 warnings`.
2. Render `review.html` at `360px`, `768px`, and `1280px` with JavaScript off and verify:
   - `document.documentElement.scrollWidth > document.documentElement.clientWidth` returns `false` (`360/360`, `768/768`, `1280/1280`)
   - `[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth)` returns `[]`
   - Fix clipped `<select>` text in `.review-toolbar` at `1280px` by switching `.review-toolbar` to a two-column layout
   - Every standalone `<button>`, `<a href>`, `<input>`, and `<select>` has `min-height: 44px`, body text is `>= 16px`, contrast is `>= 4.5:1`, and all 12 enabled tab stops show a visible focus outline and proper semantics in the Accessibility tree.
3. Save the W3C checker result in `checks/` and capture full-page screenshots at `screenshots/review-360.png`, `screenshots/review-768.png`, and `screenshots/review-1280.png`.
```

### Prompt 3 (`PROTOTYPE.md` & Shared `styles.css` Consolidation — Commits `4527b0a`, `79d790c`)

```text
Prepare `PROTOTYPE.md` covering the team, how to open the static files offline, the three screens and their links, design choices against the brief's "Fix these" list, controls not wired yet, and the plain CSS spacing scale (`0.25rem` to `3rem`) and breakpoints (`360px`, `768px`, `1280px`). Then audit and repair the shared root `styles.css` so `.campaign-page`, `.review-page`, and `.schedule-page` rules coexist without conflicts.
```

---

## Screen 3 — `schedule.html` (Interview Scheduling — Member 3: Trọng)

### Prompt 1 (Initial Layout Shell & Top Sections — Commit `04dc61c`)

#### Prompt 1A (Initial Draft Before `AGENTS.md` Team Scoping Update)

```text
Read `AGENTS.md` and `ClubFlow-final-project-brief.pdf` first and strictly follow all stack rules, spacing scale (`0.25rem` to `3rem`), semantic HTML rules, and the Never List.

Create Screen 3: `schedule.html` (Interview Scheduling) and its styles in `styles.css` (plain CSS, mobile-first for `360px`, `768px`, and `1280px`, zero `!important`). Start by building the layout shell and top sections:

1. **Header & Navigation (`<header>`, `<nav>`)**:
   - Campaign badge: `SAB — Recruitment 2026 · Draft Schedule` (Applications: Oct 15 – Oct 30, 2026; Interview Date: Nov 5, 2026). Signed-in user: `Minh Anh (SAB Executive)`.
   - Navigation using relative links only: `index.html` (Create Recruitment Campaign), `review.html` (Application Review), and `schedule.html` (Interview Schedule — active).
2. **Page Header**:
   - Breadcrumb, `<h1>Interview Scheduling</h1>`, secondary `<button type="button">Export Timetable</button>`, and primary focal action `<button type="button">Approve & Confirm Schedule</button>`.
3. **4 Summary Cards (`<h2>` section)**:
   - Shortlisted Applications: `8` candidates (From Stage 2 Review)
   - Scheduled Interviews: `4` sessions (Status: Proposed)
   - Scheduling Conflicts: `2` overlaps (Interviewer & room overlap at 09:20–09:40)
   - Unassigned Applications: `2` unscheduled (Needs manual slot allocation)
4. **Conflict Alert Banner**:
   - Warning message: "Scheduling conflict detected: Interviewer Nguyễn Thảo Vy and Room A (Media Lab) are double-booked at 09:20–09:40 on Nov 5, 2026 (affecting Lê Thu Hà and Đặng Nguyễn Hoàng Phúc Huyền Trân)." with `<button type="button">Resolve Conflict</button>`.
5. **Automated Scheduling Parameters (`<h2>` section)**:
   - Form controls with explicit visible `<label for="...">` on every input/select: Target Date (`2026-11-05`), Time Window (`09:00 AM – 12:00 PM`), Slot Duration (`20 min per session`), Active Rooms (`3 Rooms: Room A, Room B, Room C`), Assigned Panelists (`3 Panelists: Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam`), and `<button type="button">Regenerate Schedule</button>`.
```

#### Prompt 1B (Read-Only Audit Against Updated `AGENTS.md`)

```text
Read the new AGENTS.md and check the current schedule.html and style.css still fits to the current requirements, dont made any modification to these 2 file
```

#### Prompt 1C (Scoped Initial Structure of `schedule.html` and `styles.css` — Commit `04dc61c`)

```text
Read AGENTS.md and docs/ClubFlow-final-project-brief.pdf. I am Member 3 building `schedule.html` (Interview Scheduling) using static HTML5 and plain CSS. 

Create the initial structure of `schedule.html` and its scoped styles in `styles.css` (mobile-first for 360px, 768px, and 1280px, zero `!important`), focusing on the top sections:
1. **Header & Navigation (`<header>`, `<nav>`):** Campaign badge ("SAB — Recruitment 2026 · Draft Schedule"), signed-in user ("Minh Anh — SAB Executive"), and relative links to `index.html`, `review.html`, and `schedule.html` (active).
2. **Page Header:** Breadcrumb, `<h1>Interview Scheduling</h1>`, secondary `<button type="button">Export Timetable</button>`, and primary focal action `<button type="button">Approve & Confirm Schedule</button>`.
3. **4 Summary Cards:** Shortlisted (8), Scheduled (4), Conflicts (2), Unassigned (2).
4. **Conflict Alert Banner:** Warning banner about the double-booking at 09:20–09:40 with a `<button type="button">Resolve Conflict</button>`.
5. **Automated Scheduling Parameters Section:** Form controls with visible `<label for="...">` elements for Target Date, Time Window, Slot Duration, Active Rooms, Assigned Panelists, and a `<button type="button">Regenerate Schedule</button>`.
```

---

### Prompt 2 (Search & Filter Toolbar, 8-Row Schedule Table, and Internal Footer — Commit `a416802`)

```text
Continue building `schedule.html` and updating `styles.css`. Add the remaining sections following AGENTS.md strictly:
1. **Search & Filter Toolbar:** `<input id="search-schedule" type="search">` with a visible `<label>`, `<select id="filter-status">` with a visible `<label>`, `<button type="button">Save Changes</button>`, and candidate count text.
2. **Schedule Table (wrapped in `.table-scroll-wrapper` with `overflow-x: auto`):**
   - Distinct interviewers (Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam - none of them are applicants).
   - Exactly 8 rows (4 Proposed, 2 Conflict, 2 Unassigned) including the long name `Đặng Nguyễn Hoàng Phúc Huyền Trân` to test clean text wrapping at 360px.
   - Action buttons as real `<button type="button">` (`Edit`, `Resolve`, `+ Assign Slot`).
   - Table footer summary text matching the counts.
3. **Footer (`<footer>`):** Simple internal campaign workspace note. Do NOT include copyright 2025, Privacy Policy, Terms of Service, Support Center, or the word "Verified".
```

---

### Prompt 3 (Responsive Overflow Audit, 44px Tap Targets, Contrast, and W3C Validation Fixes — Commit `54fa89e`)

```text
Audit `schedule.html` and `styles.css` against AGENTS.md and fix any issues for a static JavaScript-disabled environment:
1. **Responsive & No Horizontal Scroll:** Ensure no page-level horizontal scroll at 360px, 768px, and 1280px. The table must scroll horizontally only inside `.table-scroll-wrapper`. Long names must wrap cleanly at 360px.
2. **Tap Targets & Contrast:** All standalone `<button>` and `<a href>` elements must have `min-height: 44px` at 360px. Body text must be `>= 16px` with a 4.5:1 minimum contrast.
3. **Semantic HTML & Accessibility:** Verify proper landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), a single `<h1>` with sequential heading levels, and visible `<label for="...">` linked to all inputs/selects. Ensure zero errors.
```
