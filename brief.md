# ClubFlow Prompt Brief (`brief.md`)

## PA#3 — Foundation, contract and mock

### November 26, 2026 (Vietnam time)

The following are the original prompts from this conversation, in order.

```text
nhóm tôi bắt đầu làm pa3, hãy lên link github của nhóm tôi, trong branch pa3, docs/superpowers/plans/ có file teamplan của pa3, hãy đọc và phân tích xem nhiệm vụ của tôi lần này là gì, mssv của tôi là 24127107
```

```text
hãy tóm tắt yêu cầu ở mục các gate bắt buộc, trong phần này tôi phải làm gì
```

```text
hãy chốt phương án tối ưu cho nhóm tôi ở g0, sau đó viết tất cả các yêu cầu ở g0,g1,g2 ở folder C:\Users\Legion\Documents\javascript\wad-project
```

## PA#2 Prompt Brief

Prompts given to the coding assistant in chronological order alongside `AGENTS.md`:

---

## Screen 1 — `index.html` (Create Recruitment Campaign — Member 1: Phúc)

### Prompt 1 — Commit `c4378db`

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

### Prompt 2 — Commit `79d790c`

```text
Review `index.html`, `review.html`, `schedule.html`, and the combined root `styles.css` to fix any cross-screen styling issues after merging teammates' branches:
1. Preserve all shared `:root` tokens and keep page-specific styles scoped under `.campaign-page`, `.review-page`, and `.schedule-page` in `styles.css` so no selector collides across the three screens.
2. Add `class="campaign-page"` to `<body>` in `index.html`, fix the closing `</body>` tag placement, correct the `.campaign-page` selector scoping in `styles.css`, and restore the `.schedule-page` section so all three screens render accurately with JavaScript disabled.
```

### Prompt 3 — Commits `bf47574`, `4b8e92d`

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

## Screen 2 — `review.html` (Application Review — Member 2: Trung, from `docs/review-prompts.md`)

### Prompt 0 (Align Project Instructions — Commit `da03036`)

```text
Read AGENTS.md, the uploaded AGENTS-Copy.md if available, and docs/ClubFlow-final-project-brief.pdf.
The team explicitly chooses static HTML5 and plain CSS for PA#2.
If AGENTS.md still requires React for PA#2, update that instruction while preserving the product requirements.
Use root index.html, review.html, schedule.html, and shared styles.css.
Require all essential content to be readable without JavaScript.
Do not require React, JSX, Vite, npm installation, localStorage, API calls, a database, or dist/ for these static pages.
Preserve the existing apps/ scaffold for later work. Do not migrate or delete it.
Keep the coherent campaign timeline, accessibility rules, Fix these requirements, and static prototype limitations from the agreed instructions.
Do not create a duplicate rule.md. Explain only actual changes.
```

### Prompt 1 (Inspect and Plan — Commit `4527b0a`)

```text
I am Member 2. Today I must complete the static Application Review screen, review.html.
Read AGENTS.md, docs/ClubFlow-final-project-brief.pdf, and existing root index.html and styles.css.
Inspect schedule.html and PROTOTYPE.md if present.
Match the team's existing design tokens, campaign data, timeline, and filenames.
If teammate files are missing, report that dependency and propose an isolated fallback without overwriting files.
List the Review screen requirements, layout, sample dataset, and exact files to edit. Do not implement yet.
Include statistics, search/filter/sort/pagination and export UI, application rows, a visible detail panel, CV information, motivation, internal notes, screening decisions, and navigation to scheduling.
Distinguish full-product actions from static representations. Do not turn this into a React or backend task.
```

### Prompt 2 (Implement the Static Page — Commit `4527b0a`)

```text
Implement root review.html and scoped additions to shared styles.css using the agreed plan and AGENTS.md.
Use semantic HTML5 and plain CSS only. Do not add JavaScript, React, Bootstrap or Tailwind.
Reuse existing design tokens and shared components; scope new selectors under .review-page or review-prefixed classes. Do not replace the stylesheet or alter teammates' layouts.
Show the correct Application Review title, consistent campaign details, meaningful statistics, list tools, application rows, and a selected application detail panel visible without JavaScript.
Show applicant information, position, motivation statement, CV details, an Executive-only note field, and Shortlist Candidate / Reject actions.
Use fictional records with consistent counts. Include one applicant with two independent application IDs for different positions. Distinguish total applications from unique applicants.
Native links and form controls should work normally. Clearly identify or disable actions that cannot operate in this static prototype; do not pretend to save, filter, export or change decisions. Do not create fake links or missing CV downloads.
Use relative links to index.html and schedule.html. Include shortlisted examples to justify the scheduling link. Report missing destination files rather than creating another member's screen.
Keep the list and details readable side-by-side or stacked. Do not include prohibited verification claims or template footer text.
```

### Prompt 3 (Improve Responsive Layout and Accessibility — Commit `4527b0a`)

```text
Inspect review.html at widths 360px, 768px and 1280px with JavaScript disabled.
Use available browser tools; if unavailable, clearly separate source inspection from unperformed browser checks.
Keep both the list and detail panel readable. Use a responsive stack on small screens and columns only where space permits.
Eliminate page-level horizontal scrolling without hiding overflow on html, body, or the main layout. A wide table may scroll inside its own wrapper.
Make long Vietnamese names and position titles wrap cleanly.
Follow AGENTS.md for the spacing scale, breakpoints, 44px standalone touch targets, 16px body text, contrast, labels, focus states and heading order.
Fix only Review-related issues. Preserve shared styles used by other screens.
Report real changes and checks; do not invent validation results.
```

### Prompt 4 (Verify and Document the Handoff — Commits `4527b0a`, `3a7e652`)

```text
Review the static page against the brief and AGENTS.md. Check the title, coherent campaign dates, statistics, separate applications per position, shortlist semantics, internal notes, list/detail readability, navigation and assets.
Do not test static mock actions as if they had JavaScript behavior. Record their limitations instead.
If browser tools are available, capture actual screenshots at 360px, 768px and 1280px as screenshots/review-360.png, screenshots/review-768.png and screenshots/review-1280.png.
Use an available HTML validator, fix reported errors, and record the validator and actual results under checks/. Do not claim official W3C validation unless it ran.
Update PROTOTYPE.md with the actual paths of implemented pages, opening instructions, sample data, static controls, differences from the reference and remaining work. This is a static submission: do not add a React build or dist requirement.
Collect original reference images in docs/pa1/ only from supplied source assets. Do not confuse reference images with implementation screenshots.
Prepare factual notes for Member 3's AI-LOG.md using prompts, issues and changes from this session; do not invent historical evidence.
```

### Prompt 5 (Commit and Open Pull Request — Commits `2bde567`, `79d790c`, `707ee69`, `6806a3e`)

```text
Inspect git status, origin/main, branch Trung and existing PRs before changing branches.
Use branch Trung for my contribution and preserve unrelated work. Do not reset history, force-push or push directly to main.
Stage only my Review page, scoped stylesheet changes, relevant documentation and genuine evidence.
Use commits that reflect actual work. Do not fabricate a separate responsive-fix commit when there was no such change.
Create or update a PR from Trung to main. If the previous PR from Trung was merged, create a new PR for the new changes.
Describe the implemented static screen, simulated controls, checks actually performed, and integration dependencies.
Do not merge automatically.
```

---

## Screen 3 — `schedule.html` (Interview Scheduling — Member 3: Trọng)

### Prompt 1A — Commit `04dc61c`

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

### Prompt 1B — Commit `04dc61c`

```text
Read the new AGENTS.md and check the current schedule.html and style.css still fits to the current requirements, dont made any modification to these 2 file
```

### Prompt 1C — Commit `04dc61c`

```text
Read AGENTS.md and docs/ClubFlow-final-project-brief.pdf. I am Member 3 building `schedule.html` (Interview Scheduling) using static HTML5 and plain CSS. 

Create the initial structure of `schedule.html` and its scoped styles in `styles.css` (mobile-first for 360px, 768px, and 1280px, zero `!important`), focusing on the top sections:
1. **Header & Navigation (`<header>`, `<nav>`):** Campaign badge ("SAB — Recruitment 2026 · Draft Schedule"), signed-in user ("Minh Anh — SAB Executive"), and relative links to `index.html`, `review.html`, and `schedule.html` (active).
2. **Page Header:** Breadcrumb, `<h1>Interview Scheduling</h1>`, secondary `<button type="button">Export Timetable</button>`, and primary focal action `<button type="button">Approve & Confirm Schedule</button>`.
3. **4 Summary Cards:** Shortlisted (8), Scheduled (4), Conflicts (2), Unassigned (2).
4. **Conflict Alert Banner:** Warning banner about the double-booking at 09:20–09:40 with a `<button type="button">Resolve Conflict</button>`.
5. **Automated Scheduling Parameters Section:** Form controls with visible `<label for="...">` elements for Target Date, Time Window, Slot Duration, Active Rooms, Assigned Panelists, and a `<button type="button">Regenerate Schedule</button>`.
```

### Prompt 2 — Commit `a416802`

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

### Prompt 3 — Commits `54fa89e`, `9eebf80`, `ef90884`

```text
Audit `schedule.html` and `styles.css` against AGENTS.md and fix any issues for a static JavaScript-disabled environment:
1. **Responsive & No Horizontal Scroll:** Ensure no page-level horizontal scroll at 360px, 768px, and 1280px. The table must scroll horizontally only inside `.table-scroll-wrapper`. Long names must wrap cleanly at 360px.
2. **Tap Targets & Contrast:** All standalone `<button>` and `<a href>` elements must have `min-height: 44px` at 360px. Body text must be `>= 16px` with a 4.5:1 minimum contrast.
3. **Semantic HTML & Accessibility:** Verify proper landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), a single `<h1>` with sequential heading levels, and visible `<label for="...">` linked to all inputs/selects. Ensure zero errors.
```

---

## Cross-Screen Responsive Refinement & Verification (`styles.css`, `schedule.html`, `checks/`, `screenshots/`, `PROTOTYPE.md`, `AI-LOG.md`)

### Prompt 4 — Commit `5020fb1` (Responsive `<select>`/`<input>` Width Fix, `deviceScaleFactor: 1` Screenshots & Verification Evidence)

```text
We need to fix the specific rubric deductions identified in our PA#2 evaluation to raise our score across Responsive Design, `brief.md`, and `AI-LOG.md`. Please execute the following 4 tasks in order on our current branch (`pa2`):

### Task 1: Fix clipped `<select>` and `<input>` text in `styles.css` (`schedule.html` & `index.html`)
1. **In `.schedule-page` (`schedule.html` & `styles.css`)**:
   - The long `<select>` controls inside `.parameters-grid` (especially `#assigned-panelists`: `"3 Panelists: Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam"` and `#active-rooms`: `"3 Rooms: Room A, Room B, Room C"`) and `.toolbar-filters` are getting their text clipped because their parent grid columns are too narrow.
   - Update `.schedule-page .parameters-grid` and `.schedule-page .toolbar-filters` in `styles.css`:
     - At `360px` and `768px`, stack long fields in a single column (`grid-template-columns: minmax(0, 1fr)`) or make `#assigned-panelists` and `#active-rooms` (`.form-field:nth-child(4)`, `.form-field:nth-child(5)`) span the full row (`grid-column: 1 / -1`) so the full selected option text is completely readable without clicking.
     - At `1280px`, give `#assigned-panelists` and `#active-rooms` enough column width (e.g., use a 2-column or 3-column grid where `#assigned-panelists` spans 2 columns or `grid-column: 1 / -1`) so no `<select>` text is truncated.
2. **In `.campaign-page` (`index.html` & `styles.css`)**:
   - In `.position-fields` (Currently `grid-template-columns: repeat(3, minmax(0, 1fr))` at `>= 48rem`), the 3-column row makes the `Role Title` and `Department / Team` `<input>` boxes too narrow, clipping long position titles before clicking into the field.
   - Update `.position-fields` in `styles.css` so that at `768px` (`48rem`) the fields stack in 1 column (or `Role Title` spans the full width `grid-column: 1 / -1` with `Department` and `Vacancies Quota` on the second row), ensuring the full position title and department name are completely visible at `360px`, `768px`, and `1280px` without horizontal overflow.

### Task 2: Re-run independent verification & recapture all 9 screenshots at `deviceScaleFactor: 1`
After fixing `styles.css`, run an automated headless browser check (`javaScriptEnabled: false`, `deviceScaleFactor: 1`) across all three pages (`index.html`, `review.html`, `schedule.html`) at `360px`, `768px`, and `1280px` CSS px:
1. Recapture all 9 full-page screenshots at `deviceScaleFactor: 1` so image pixel widths match `360`, `768`, and `1280` exactly:
   `screenshots/index-360.png`, `screenshots/index-768.png`, `screenshots/index-1280.png`,
   `screenshots/review-360.png`, `screenshots/review-768.png`, `screenshots/review-1280.png`,
   `screenshots/schedule-360.png`, `screenshots/schedule-768.png`, `screenshots/schedule-1280.png`.
2. Save reproducible verification outputs into `checks/responsive-verification.md` (Console checks for horizontal overflow `document.documentElement.scrollWidth > document.documentElement.clientWidth`, overflowing child elements outside `.table-scroll-wrapper`, `44px` minimum tap-target heights on standalone `<button>` and `<a href>`, and `<select>`/`<input>` text visibility `scrollWidth <= clientWidth`), and update `checks/validator-index.*`, `checks/validator-review.*`, `checks/validator-schedule.*` via W3C Nu HTML Checker (`https://validator.w3.org/nu/`) so every check is 100% reproducible from the zip.

### Task 3: Update `brief.md` to prove verbatim chronological prompt usage
- Map each prompt block in `brief.md` explicitly to the exact commit hash in `git log` where that prompt was executed, including this final **Prompt 4** (Responsive & Verification Refinement on `pa2`), and remove any meta-summary prose that makes the prompts look reconstructed.

### Task 4: Update `AI-LOG.md` & `PROTOTYPE.md` on the latest commit
- Append a new entry to `AI-LOG.md` (using the exact 6-field format: `Tool`, `Asked for`, `Kept`, `Changed`, `Rejected`, `By hand`) documenting this exact fix: fixing the clipped `<select>` controls on `schedule.html` and `.position-fields` inputs on `index.html`, re-capturing all 9 screenshots at `deviceScaleFactor: 1`, and recording reproducible check outputs in `checks/responsive-verification.md`.
- Update `PROTOTYPE.md` so every file path, screen description, and commit hash referenced in `AI-LOG.md` and `PROTOTYPE.md` exists in the repository and matches `git log`.
```


### Prompt 5 — Branch `pa2` (Shorten `<select>` Option Labels in `schedule.html`, Recapture `schedule-*.png` & Re-validate W3C)

```text
Please fix the clipped `<select>` text issue in `schedule.html` and `styles.css`, and regenerate the updated screenshots and verification evidence so our ZIP package has zero clipped content at `360px`, `768px`, and `1280px`:

### 1. Shorten `<select>` option labels in `schedule.html` and move full details to `.form-helper`
In `schedule.html` inside `.parameters-grid`:
- Native `<select>` controls cannot wrap text on narrow viewports (`360px`), so long `<option>` strings like `"3 Panelists: Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam"` get clipped.
- Update `#active-rooms` (`schedule.html` around line 213) to use concise, non-clipping option labels while keeping the full room names in the `.form-helper` below it:
  ```html
  <select id="active-rooms" name="active_rooms" class="form-control">
    <option value="rooms-a-b-c" selected>All 3 Rooms (A, B, C)</option>
    <option value="rooms-a-b">2 Rooms (A, B)</option>
    <option value="room-a">1 Room (Room A)</option>
  </select>
  <span class="form-helper">Active: Room A (Media Lab), Room B (Conf Rm), Room C (Studio)</span>
  ```
- Update `#assigned-panelists` (`schedule.html` around line 224) to use concise summary labels in `<option>` and display the full list of 3 panelist names in `.form-helper` below it (which wraps cleanly at `360px`):
  ```html
  <select id="assigned-panelists" name="assigned_panelists" class="form-control">
    <option value="panelists-all" selected>All 3 Department Panelists</option>
    <option value="panelists-content-ops">2 Panelists (Content &amp; Ops)</option>
    <option value="panelists-design-ops">2 Panelists (Design &amp; Ops)</option>
  </select>
  <span class="form-helper">Panelists: Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam</span>
  ```

### 2. Give `.parameters-grid` generous column widths in `styles.css`
- In `styles.css` under `.schedule-page`, ensure `.parameters-grid` stacks in 1 column (`grid-template-columns: minmax(0, 1fr)`) below `768px`, uses 2 columns at `768px` with the 5th field (`.schedule-page .parameters-grid .form-field:last-child`) spanning the full row (`grid-column: 1 / -1`), and uses a spacious 3-column layout at `1280px` where no `<select>` or `<input>` text is ever clipped.

### 3. Recapture screenshots & re-validate `schedule.html`
1. With JavaScript disabled and `deviceScaleFactor: 1`, recapture full-page screenshots of `schedule.html` at `360px`, `768px`, and `1280px` and overwrite:
   - `screenshots/schedule-360.png`
   - `screenshots/schedule-768.png`
   - `screenshots/schedule-1280.png`
   Verify visually that `"All 3 Department Panelists"` and `"All 3 Rooms (A, B, C)"` are 100% visible inside their `<select>` boxes without any truncation at all three widths, and that the `.form-helper` text below them shows all three panelist names clearly.
2. Re-run the W3C Nu HTML Checker on the updated `schedule.html` (`0 errors`) and update `checks/validator-schedule.png` (and any verification markdown in `checks/`).
3. Update `AI-LOG.md` and `brief.md` to record this exact fix and commit hash so the repository state, screenshots, and documentation match 100%.
```
