# PA#2 Prompt Brief (`brief.md`)

This file records the exact prompts and constraints used by each team member to build the three static HTML5 + plain CSS screens of the **ClubFlow — SAB Recruitment 2026** Executive workflow (`index.html` → `review.html` → `schedule.html`).

## Member 3 — Screen 3: `schedule.html` (Interview Scheduling)

### Shared Project Rules & Constraints (`AGENTS.md` Context Loaded in Session)

- **Product Source & Scope (`docs/ClubFlow-final-project-brief.pdf`)**:
  - Single-club semester application (`Student Activities Board — SAB`, campaign `SAB Recruitment 2026`) with pre-created accounts for Executives, Applicants, and Interviewers.
  - Three screens of the Executive main flow in exact order:
    1. `index.html` — Create Recruitment Campaign
    2. `review.html` — Application Review
    3. `schedule.html` — Interview Scheduling
  - Unified timeline across all three screens:
    - Application Opening Date: `Oct 15, 2026`
    - Application Closing Date: `Oct 30, 2026`
    - Interview Date: `Nov 5, 2026`
- **Stack, Spacing Scale & Responsive Rules**:
  - Static HTML5 (`index.html`, `review.html`, `schedule.html`) and plain CSS (`styles.css`) at repository root. Zero JavaScript dependency (graded with JavaScript disabled).
  - CSS custom properties (`:root`) for colors, typography, and strict spacing scale (`0.25rem`, `0.5rem`, `0.75rem`, `1rem`, `1.5rem`, `2rem`, `3rem`). Zero `!important` and zero arbitrary magic spacing numbers outside the scale.
  - Mobile-first base styles targeting `360px` (phone), scaling up via `@media (min-width: 768px)` (tablet) and `@media (min-width: 1280px)` (laptop).
  - Shared CSS scoping: page-specific rules scoped to `.campaign-page`, `.review-page`, or `.schedule-page`.
- **Never List & "Fix these" Constraints**:
  - Never rely on JavaScript for rendering data, opening drawers, or navigating between pages.
  - Never use root-relative links, folder links, or dead links: use `href="index.html"`, `href="review.html"`, `href="schedule.html"` (or `<form action="...">`). Never use `/review.html`, `href="#"`, or `<button onclick="...">`.
  - Never cause horizontal page scroll or hide overflow: no fixed pixel widths that overflow `360px`, and never apply `overflow-x: hidden` to `html`, `body`, or main layout containers. Data tables scroll horizontally only inside `.table-wrapper` / `.table-scroll-wrapper` (`overflow-x: auto`).
  - Never create small tap targets or low-contrast text: every standalone `<button>` and `<a href>` must have `min-height: 44px` at `360px`. Body text must be at least `16px` (`1rem`), and all text/buttons must pass a `4.5:1` contrast ratio.
  - Never violate semantic HTML: use `<header>`, `<nav>`, `<main>`, and `<footer>`; include exactly one `<h1>` per page with no skipped heading levels (`h1` -> `h2` -> `h3`); provide a visible `<label for="...">` for every `<input>`, `<select>`, and `<textarea>`; and include `alt` on every `<img>`.
  - Never include prohibited content from the "Fix these" list: no `"Verified"`, `"Verified Student"`, `"100% verified"`, `"Verified Attachments"`, and no template footer text (`"© 2025 ClubFlow"`, `"Privacy Policy"`, `"Terms of Service"`, `"Support Center"`).
- **Verification Checklist**:
  1. Disable JavaScript in DevTools and check `360px`, `768px`, and `1280px` viewports.
  2. Run `document.documentElement.scrollWidth > document.documentElement.clientWidth` in Console (must return `false` at all three widths).
  3. Run `[...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > document.documentElement.clientWidth)` (must return `[]`, excluding elements inside a table's scrolling wrapper).
  4. Validate each HTML file at `validator.w3.org/nu` via File Upload (`0 errors` required) and inspect the DevTools Accessibility tree.

---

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
