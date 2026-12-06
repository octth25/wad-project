# AI Collaboration Log (`AI-LOG.md`)

This log documents AI assistance used across the PA#2 static HTML5 and plain CSS prototype (`index.html`, `review.html`, `schedule.html`, and `styles.css`), consolidated in team order (**Phúc → Trung → Trọng**) and formatted using the unified 6-field structure (`Tool`, `Asked for`, `Kept`, `Changed`, `Rejected`, `By hand`).

---

## Member 1 (Phúc) — Screen 1: Create Recruitment Campaign (`index.html`, `styles.css`, `screenshots/`)

## 2026-11-05 — PA#2 Requirements Analysis & Implementation Planning (`AGENTS.md`, `docs/ClubFlow-final-project-brief.pdf`)
Tool: ChatGPT (OpenAI)
Asked for: Analyze the PA#2 requirements from `docs/ClubFlow-final-project-brief.pdf` and `AGENTS.md`, identify the required deliverables, and plan the implementation of the three responsive static HTML5/CSS screens across the team.
Kept: Kept the three-screen Executive workflow breakdown (`index.html` → `review.html` → `schedule.html`), the mobile-first responsive viewport targets (`360px`, `768px`, and `1280px`), the JavaScript-disabled grading constraint, the `:root` spacing scale (`0.25rem` to `3rem`), and the deliverable checklist covering semantic HTML, shared CSS, screenshots, and Git history.
Changed: Adapted the implementation plan to the team's division of ownership, assigning Screen 1 (`index.html` — Create Recruitment Campaign) and shared design foundations to my branch while Screen 2 (`review.html`) and Screen 3 (`schedule.html`) were assigned to Trung and Trọng.
Rejected: Rejected treating PA#2 as a dynamic backend or React SPA application; enforced static HTML5 and plain CSS without JavaScript handlers, API calls, or database persistence.
By hand: Reviewed `docs/ClubFlow-final-project-brief.pdf` and its "Fix these" list by hand, confirming the required campaign fields, department/position quotas, and prohibited content (`"Verified"` badges and template footer links) before writing code.

## 2026-11-06 — Screen 1 Create Recruitment Campaign Implementation (`index.html`, `styles.css`)
Tool: ChatGPT (OpenAI)
Asked for: Implement `index.html` (Create Recruitment Campaign) and its responsive styles in `styles.css` based on the ClubFlow Screen 1 specification and team rules in `AGENTS.md`.
Kept: Kept the semantic layout in `index.html` (commit `c4378db`), including the self-contained inline `<svg class="svg-sprite" aria-hidden="true">`, `<header class="topbar">`, `<aside class="sidebar">` with `<nav class="main-navigation">` linking relatively to `index.html` (`aria-current="page"`), `review.html`, and `schedule.html`, `<main class="workspace" id="main-content">`, `.hero.card` with `<h1>Create Recruitment Campaign</h1>` and action buttons (`Save as Draft`, `Preview Campaign`, `Publish Campaign`), `<form id="campaign-form" action="review.html" method="get">`, Section 1 (`1. Campaign Overview & Timeline` with explicit `<label for="...">` inputs `#campaign-name`, `#host-club`, `#campaign-description`, `#application-opening`, `#application-closing`, `#submission-instructions`), Section 2 (`2. Recruitment Departments & Positions` with three `<article class="position-card">` blocks for `Content Team Specialist`, `Event Operations Coordinator`, and `Media & Visual Designer`), and `<footer class="page-footer">`.
Changed: Organized the CSS rules for integration into the repository's shared root `styles.css` rather than keeping a standalone Screen 1 stylesheet, added explicit `title` attributes explaining static prototype controls (`Save as Draft`, `Preview Campaign`, `Add Position`, `Back to Campaigns`), and rewrote candidate submission instructions in `#submission-instructions` to remove the prohibited phrase `"verified student credentials"`.
Rejected: Rejected replacing the repository's root `AGENTS.md` with a separate generated rules file, rejected dead `href="#"` links on un-wired sidebar items (using non-link `<span class="nav-item nav-unwired">` for `Dashboard` and `Help & Support`), and rejected template footer text (`© 2025 ClubFlow`, `Privacy Policy`, `Terms of Service`, `Support Center`).
By hand: Inspected `index.html` in the browser with JavaScript disabled, checked every `<label for="...">` and `<input>`/`<textarea>` pairing, verified that submitting `#campaign-form` navigates to `review.html` via native HTML form action, and checked text wrapping at `360px`, `768px`, and `1280px`.

## 2026-11-06 — GitHub Branch Management & Screen 1 Code Submission (`index.html`, `styles.css`)
Tool: ChatGPT (OpenAI)
Asked for: Provide the Git workflow to work on my personal member branch, stage and commit Screen 1 files (`index.html` and `styles.css`), and push changes without overwriting teammates' work on `main`.
Kept: Kept the Git commands for verifying branch status, staging specific Screen 1 files, writing descriptive commit messages, pushing to my member branch, and opening Pull Requests for team review.
Changed: Adjusted the branch integration target when the team established `pa2` as the shared PA#2 integration branch instead of merging unfinished single-screen changes directly into `main`.
Rejected: Rejected pushing unreviewed integration changes directly to `main` and rejected using `git push --force` to overwrite remote history.
By hand: Ran `git status`, `git branch`, `git diff`, and `git push` manually in the terminal and verified the branch history on GitHub.

## 2026-11-07 — Shared Stylesheet Integration Across Screens (`styles.css`, `index.html`, `review.html`)
Tool: ChatGPT (OpenAI)
Asked for: Explain how to merge the Create Recruitment Campaign stylesheet (`styles.css`) with the existing Application Review (`review.html`) and Interview Scheduling (`schedule.html`) styles without deleting or breaking teammates' CSS rules.
Kept: Kept the shared `:root` design tokens, common reset/layout foundations, and page-scoped selector architecture (`.campaign-page`, `.review-page`, `.schedule-page`) in the single root `styles.css` (commit `c4378db`).
Changed: Adapted the CSS merge to preserve all existing `.review-page` and `.schedule-page` selectors in root `styles.css` while appending the Campaign layout and component styles under `.campaign-page`.
Rejected: Rejected overwriting the shared `styles.css` with only Screen 1's CSS file, which would have stripped styles needed by `review.html` and `schedule.html`.
By hand: Compared diffs in `styles.css` before committing and opened all three HTML pages locally to check for selector collisions.

## 2026-11-08 — Cross-Screen CSS Debugging & Body Scope Fixes (`index.html`, `review.html`, `schedule.html`, `styles.css`)
Tool: ChatGPT (OpenAI)
Asked for: Review `index.html`, `review.html`, `schedule.html`, and the combined `styles.css` to diagnose why Campaign and Scheduling layouts were rendering with missing styles after the initial branch merge.
Kept: Kept the root-cause diagnosis identifying (1) the missing `class="campaign-page"` on `<body>` and a premature closing `</body>` tag in `index.html`, (2) an invalid CSS scoping selector in `styles.css`, and (3) missing `.schedule-page` rules from the merged `styles.css`.
Changed: Opening `index.html` and `schedule.html` in Chrome DevTools at `360px`, `768px`, and `1280px` with JavaScript disabled after commit `c4378db` caught that `index.html` rendered unstyled and `schedule.html` lost its table/card layout; inspecting the DOM and W3C validator output caught a missing `class="campaign-page"` on `<body>` and a premature closing `</body>` tag in `index.html`. Instructed the assistant to add `<body class="campaign-page">` at line 11 of `index.html`, fix the closing `</body>` placement (commit `79d790c`), correct the `.campaign-page` scoped selectors in `styles.css`, and restore the `.schedule-page` stylesheet section so all three screens render properly from the shared `styles.css`.
Rejected: Rejected assuming that a clean Git merge without conflict markers guaranteed visual correctness across all three screens.
By hand: Opened `index.html`, `review.html`, and `schedule.html` side by side in Chrome with JavaScript disabled after applying the fix and verified that all three screens loaded their scoped styles from `styles.css` without visual regressions.

## 2026-11-08 — Screen 1 Responsive Testing, Full-Page Screenshots & Git Sync (`index.html`, `screenshots/index-360.png`, `screenshots/index-768.png`, `screenshots/index-1280.png`)
Tool: ChatGPT (OpenAI)
Asked for: Provide the procedure to verify `index.html` at `360px`, `768px`, and `1280px` in Chrome DevTools with JavaScript disabled, capture full-page screenshots, and push the updated screenshots and AI log to the shared branch.
Kept: Kept the exact viewport dimensions (`360px`, `768px`, `1280px`), the Chrome DevTools Command Menu `Capture full size screenshot` workflow with JavaScript disabled, and the Git commands to pull teammate updates and push `screenshots/index-360.png`, `screenshots/index-768.png`, and `screenshots/index-1280.png` (commits `bf47574` and `4b8e92d`).
Changed: Used full-page DevTools captures rather than viewport-cropped window screenshots so the entire campaign form and all three position cards were captured at each breakpoint.
Rejected: Rejected using desktop-only window screenshots as evidence for `360px` and `768px` responsive behavior, and rejected force-pushing over newer teammate commits on `pa2`.
By hand: Disabled JavaScript in Chrome DevTools, checked `index.html` at `360px`, `768px`, and `1280px` for horizontal overflow and `44px` tap targets, captured `screenshots/index-360.png`, `screenshots/index-768.png`, and `screenshots/index-1280.png` by hand, and validated `index.html` with the W3C Nu HTML Checker (`checks/validator-index.png`).

---

## Member 2 (Trung) — Screen 2: Application Review (`review.html`, `styles.css`, `PROTOTYPE.md`, `checks/`, `screenshots/`)

## 2026-11-06 — Planning the Screen 2 Application Review Contribution (`AGENTS.md`, `docs/ClubFlow-final-project-brief.pdf`)
Tool: ChatGPT (OpenAI)
Asked for: Create a step-by-step implementation plan and English prompts for building Screen 2 (`review.html` — Application Review) and `PROTOTYPE.md` from `docs/ClubFlow-final-project-brief.pdf` and `AGENTS.md`.
Kept: Kept the Screen 2 requirements checklist, the implementation/verification/handoff sequence, the distinction between total applications (`8`) and unique applicants (`7`), and the requirement that both the application list and the open application detail panel remain readable simultaneously with JavaScript disabled.
Changed: Clarified that the team selected root-level static HTML5 (`review.html`) and plain shared CSS (`styles.css`) for PA#2 rather than the future-milestone React scaffold in `apps/web`, and targeted the shared `pa2` integration branch from branch `Trung`.
Rejected: Rejected the initial React/Vite `review.html` entry-point approach and rejected any `npm run build` or `dist/` dependency for the PA#2 static deliverable.
By hand: Cross-checked the Screen 2 "Fix these" items in `docs/ClubFlow-final-project-brief.pdf` by hand (wrong top-bar title `"Create Recruitment Campaign · DRAFT MODE"`, drawer covering most of the list, `"Verified"` badges, and template footer links) to ensure every item was addressed in the Screen 2 design plan.

## 2026-11-07 — Building Screen 2 Application Review & Scoped CSS (`review.html`, `styles.css`)
Tool: ChatGPT (OpenAI) for prompt design; OpenAI Codex for implementation
Asked for: Build a static HTML5 Application Review screen (`review.html`) and Review-scoped styles in `styles.css` for `SAB Recruitment 2026` featuring application statistics, search/filter/sort controls, an 8-record application list, a permanently visible selected application detail panel with CV metadata, motivation statement, executive-only internal screening notes, and static screening decision controls.
Kept: Kept `<body class="review-page">`, `<header class="review-site-header">` with the correct page badge `SAB Recruitment 2026 · Application Review` (`Applications: Oct 15–30, 2026 · Interviews: Nov 5, 2026`) and `<nav class="review-workflow-nav">` linking to `index.html`, `review.html` (`aria-current="page"`), and `schedule.html` (commit `4527b0a`). Kept the 5 `.review-stat-card` blocks (`8` Applications, `7` Unique applicants, `3` Shortlisted, `2` Rejected, `3` Awaiting review), the 8 application records (`CF26-001` through `CF26-008`) with two independent applications for `Nguyễn Gia Hân` (`CF26-001` for `Content Team Specialist`, `Shortlisted`; `CF26-002` for `Event Operations Coordinator`, `Awaiting review`), the visible `<article class="review-detail-panel" id="selected-application">` displaying `CF26-001` (`Nguyen_Gia_Han_CV.pdf`, `1.8 MB`, 43-word motivation statement, and Executive-only `#internal-notes`), and `.review-page` scoped styles in `styles.css`.
Changed: Instructed the assistant to inspect remote teammate branches first, align with `SAB Recruitment 2026` (`Oct 15–30, 2026` applications; `Nov 5, 2026` interviews), reuse the exact position titles from Screen 1 (`Content Team Specialist`, `Event Operations Coordinator`, `Media & Visual Designer`), and link an external scoped `styles.css` instead of an inline `<style>` block. Added explicit static prototype notes (`#review-control-note` and `#review-action-note`) explaining that search, filter, sort, pagination, CSV export, and decision buttons are display-only.
Rejected: Rejected a proposed alternative campaign name and `Nov 12, 2026` interview date, rejected fake CV download links (stating clearly that CV preview and download are unavailable in the static prototype), and rejected any `"Verified Student"` or `"100% verified"` text.
By hand: Inspected `review.html` in the browser with JavaScript disabled to confirm that both `.review-list-panel` and `.review-detail-panel` remain readable stacked at `360px`/`768px` and side-by-side at `1280px` without covering the list.

## 2026-11-07 — Screen 2 HTML Validation & Responsive Verification (`review.html`, `styles.css`, `checks/`, `screenshots/`)
Tool: OpenAI Codex with W3C Nu HTML Checker v26.11.5 and Chromium 155 (Playwright)
Asked for: Validate `review.html` with the W3C Nu HTML Checker and verify rendered layout at `360px`, `768px`, and `1280px` with JavaScript disabled, checking for horizontal overflow, text clipping, keyboard focus visibility, `44px` tap targets, and list/detail readability.
Kept: Kept the clean W3C validation result (`0 errors` and `0 warnings`), the zero page-level overflow measurements (`clientWidth === scrollWidth` at `360/360`, `768/768`, and `1280/1280`), the 12-tab-stop keyboard focus traversal with `3px` solid focus outlines, and the three full-page screenshots (`screenshots/review-360.png`, `screenshots/review-768.png`, `screenshots/review-1280.png`, commit `4527b0a`).
Changed: Replaced the five statistic-card `<article>` elements in `.review-stats` (`review.html` lines 50–56) with `<div class="review-stat-card">` after the W3C Nu HTML Checker reported five `"Article lacks heading"` warnings. Changed `.review-toolbar` to a two-column grid after the `1280px` render exposed clipped `<select>` text, and refined label bindings, text wrapping, focus outlines, and `44px` minimum control heights.
Rejected: Rejected treating source-only CSS inspection as a substitute for real browser rendering when an earlier local browser launch failed; required actual rendered checks in Chromium with JavaScript disabled before recording results.
By hand: Reviewed the rendered screenshots (`screenshots/review-360.png`, `screenshots/review-768.png`, `screenshots/review-1280.png`) and W3C validator output (`checks/validator-review.png` / `checks/review-verification.md`) by hand and verified keyboard tab order across all controls on `review.html`.

## 2026-11-07 — Screen 2 Documentation (`PROTOTYPE.md`) & Git Handoff (`PROTOTYPE.md`, `AI-LOG.md`)
Tool: ChatGPT (OpenAI) for workflow guidance; OpenAI Codex and Git/GitHub CLI for delivery
Asked for: Prepare `PROTOTYPE.md`, verification evidence in `checks/` and `screenshots/`, factual AI-log notes, and open a Pull Request from branch `Trung` into the shared `pa2` integration branch while preserving teammates' files.
Kept: Kept `PROTOTYPE.md`, the verification evidence in `checks/` and `screenshots/`, and PR `#6` (`https://github.com/octth25/wad-project/pull/6`, commit `4527b0a` / merge `2bde567`).
Changed: Created the `pa2` integration branch from the agreed `main` commit (`da03036`) before opening PR `#6` from `Trung` into `pa2`, and documented the cross-screen integration items (opening-date alignment, shortlisted candidate count reconciliation between Screen 2 and Screen 3, and shared `styles.css` merging) transparently in `PROTOTYPE.md`.
Rejected: Rejected claiming the entire three-screen prototype was finished when only `review.html` had been verified in isolation, and rejected opening the feature PR directly against `main` instead of `pa2`.
By hand: Checked the PR diff and file list on GitHub by hand to ensure no teammate files or `AGENTS.md` rules were overwritten.

## 2026-11-08 — Shared Stylesheet Audit & Cross-Screen Repair (`index.html`, `styles.css`)
Tool: ChatGPT (OpenAI) for prompts and Git guidance; OpenAI Codex for CSS/HTML audit and edits
Asked for: Audit and repair the shared `styles.css` after integrating Screen 1 (`index.html`), Screen 2 (`review.html`), and Screen 3 (`schedule.html`) so that shared `:root` tokens and each screen's scoped rules (`.campaign-page`, `.review-page`, `.schedule-page`) coexist without visual regressions.
Kept: Kept the unified `:root` token definitions, the `.review-page` token mappings and responsive media queries, the `.campaign-page` layout rules, and the `.schedule-page` scoped rules including `.table-scroll-wrapper` horizontal overflow containment (commit `79d790c`, merged via PR `#10` `707ee69` and PR `#12` `6806a3e`).
Changed: Fixed `index.html`'s misplaced closing `</body>` tag and `<body class="campaign-page">` scope class, restored the `.schedule-page` rules that had been omitted during an earlier CSS merge, and removed temporary local browser profile artifacts (`work/js-disabled-check/`) before committing.
Rejected: Rejected committing temporary browser profile folders or claiming rendered verification from a sandboxed environment where browser loopback access was blocked.
By hand: Ran `git status`, `git log`, and `git diff` locally in PowerShell, verified that `index.html`, `review.html`, and `schedule.html` each had their respective `campaign-page`, `review-page`, and `schedule-page` body classes, and confirmed visual rendering across all three pages in the browser with JavaScript disabled.

---

## Member 3 (Trọng) — Screen 3: Interview Scheduling (`schedule.html`, `styles.css`, `AGENTS.md`, `brief.md`, `AI-LOG.md`)

## 2026-11-06 — Screen 3 Layout Shell, Header, Summary Cards, Conflict Banner & Scheduling Parameters (`schedule.html`, `styles.css`, `AGENTS.md`)
Tool: Antigravity (Gemini)
Asked for: Build the initial structure of Screen 3 (`schedule.html` — Interview Scheduling) and its mobile-first styles in `styles.css` (`360px`, `768px`, and `1280px`, zero `!important`), covering `<header>` and `<nav>` with the campaign badge (`SAB — Recruitment 2026 · Draft Schedule`), signed-in user (`Minh Anh — SAB Executive`), and relative links (`index.html`, `review.html`, `schedule.html`), the Page Header with breadcrumb, `<h1>Interview Scheduling</h1>`, `Export Timetable`, and `Approve & Confirm Schedule`, the 4 Summary Cards (`8` Shortlisted, `4` Scheduled, `2` Conflicts, `2` Unassigned), the Conflict Alert Banner for the `09:20–09:40` double-booking, and the Automated Scheduling Parameters form with visible `<label for="...">` controls (`Target Date`, `Time Window`, `Slot Duration`, `Active Rooms`, `Assigned Panelists`) and `Regenerate Schedule`, then check alignment with the updated team rules in `AGENTS.md`.
Kept: Kept the semantic `<header class="site-header">`, `<nav class="site-nav">`, and `<main class="container main-content">` structure in `schedule.html` (commit `04dc61c`), the unified campaign timeline (`Applications: Oct 15 – Oct 30, 2026 · Interview Date: Nov 5, 2026`), the 4 `<article class="summary-card">` blocks inside `.summary-grid` totaling `8` shortlisted candidates (`4` Proposed, `2` Conflict, `2` Unassigned), the `.conflict-banner` warning naming interviewer `Nguyễn Thảo Vy`, `Room A (Media Lab)`, and candidates `Lê Thu Hà` and `Đặng Nguyễn Hoàng Phúc Huyền Trân` at `09:20–09:40`, the 5 explicitly labeled form controls (`#target-date`, `#time-window`, `#slot-duration`, `#active-rooms`, `#assigned-panelists`), and the `:root` custom properties and strict spacing scale (`--space-1: 0.25rem` through `--space-7: 3rem`) in `styles.css`.
Changed: After auditing the initial draft against the updated `AGENTS.md` team rules (commit `04dc61c`), I instructed the assistant to add `class="schedule-page"` on `<body>` in `schedule.html` (line 9) and scope all Screen 3-specific rules under `.schedule-page` in a clearly labelled section of `styles.css` (lines 439–798) so teammates' selectors on `.campaign-page` and `.review-page` would not collide. Also changed `--tap-target-min` from `2.75rem` to `44px` (`styles.css` line 75) so every standalone `<button>` and `<a href>` explicitly enforces the `44px` minimum height rule, and added `#confirm-guard-note` (`schedule.html` lines 95–97) and `.prototype-note` (`schedule.html` lines 237–239) to explain the static confirmation guard (blocking schedule approval while `2` conflicts and `2` unassigned applications remain).
Rejected: Rejected the reference screen's mismatched interview date (`Oct 27, 2026`, which occurred before the `Oct 30, 2026` application closing date in the brief's "Fix these" list) in favor of the unified `Nov 5, 2026` interview date. Rejected using `href="#"` or root-relative `/review.html` links in navigation and breadcrumbs, rejected `overflow-x: hidden` on `html`/`body`, and rejected un-scoped page selectors in `styles.css`.
By hand: Opened `schedule.html` in Chrome DevTools with JavaScript disabled across `360px`, `768px`, and `1280px` viewports, verified that the 4 summary cards stack in 1 column at `360px`, 2 columns at `768px`, and 4 columns at `1280px`, and checked that the long Vietnamese name `Đặng Nguyễn Hoàng Phúc Huyền Trân` in the conflict banner wrapped cleanly at `360px` without horizontal overflow.

## 2026-11-07 — Screen 3 Search & Filter Toolbar, 8-Row Schedule Roster Table & Internal Footer (`schedule.html`, `styles.css`)
Tool: Antigravity (Gemini)
Asked for: Complete `schedule.html` and `styles.css` by adding the Search & Filter Toolbar (`<input id="search-schedule" type="search">` and `<select id="filter-status">` with visible `<label>` elements, `<button type="button">Save Changes</button>`, and candidate count text), the 8-row Interview Schedule Table wrapped in `.table-scroll-wrapper` (`overflow-x: auto`) with distinct interviewers (`Nguyễn Thảo Vy`, `Phạm Minh Đức`, `Võ Hoàng Nam`), exact status counts (`4 Proposed`, `2 Conflict`, `2 Unassigned`), long Vietnamese name wrapping test, real `<button type="button">` row actions (`Edit`, `Resolve`, `+ Assign Slot`), a matching `<tfoot>` summary, and a simple internal campaign workspace `<footer>`.
Kept: Kept the `.roster-toolbar` form with visible `<label for="search-schedule">` and `<label for="filter-status">` (`schedule.html` lines 256–284, commit `a416802`), the `.table-wrapper.table-scroll-wrapper` container (`schedule.html` lines 287–646), all 8 `<tbody>` rows (`APP-101` through `APP-108`) with 4 `Proposed` rows (`APP-101` and `APP-104` showing `Trần Gia Huy` applying to two distinct positions in non-overlapping `09:00–09:20` and `10:00–10:20` slots, `APP-105` `Phạm Quốc Bảo`, and `APP-106` `Đỗ Đức Thắng`), 2 `Conflict` rows (`APP-102` `Lê Thu Hà` and `APP-103` `Đặng Nguyễn Hoàng Phúc Huyền Trân` both double-booking `Nguyễn Thảo Vy` and `Room A (Media Lab)` at `09:20–09:40`), and 2 `Unassigned` rows (`APP-107` `Bùi Quang Huy` and `APP-108` `Vũ Mai Linh`) with explicit reasons why no slot was assigned, plus the `<tfoot>` summary badges (`4 Proposed`, `2 Conflict`, `2 Unassigned`, `Total: 8 Candidates`) and internal workspace `<footer class="site-footer">` (`schedule.html` lines 651–660).
Changed: Removed the redundant `role="region"` attribute from `<section class="conflict-banner" aria-labelledby="conflict-alert-heading">` (`schedule.html` line 155) because `<section>` with `aria-labelledby` already has an implicit ARIA region role, while keeping `role="region" aria-labelledby="roster-section-heading" tabindex="0"` on `<div class="table-wrapper table-scroll-wrapper">` (`schedule.html` line 287) for keyboard-accessible horizontal table scrolling.
Rejected: Rejected all three data bugs from the brief's Screen 3 "Fix these" list: (1) rejected the broken footer math (`6 Proposed + 1 Conflict + 2 Unassigned = 9` for an 8-row table with only 5 Proposed rows) by enforcing `4 Proposed + 2 Conflict + 2 Unassigned = 8` across the summary cards, table rows, and `<tfoot>`; (2) rejected the single-row non-overlapping "conflict" at `09:20` by creating two actual colliding rows (`APP-102` and `APP-103`) at `09:20–09:40` with the same interviewer and room; and (3) rejected overlapping applicant/interviewer people (`Trần Gia Huy` and `Hoàng Thảo Vy` appearing as both applicants and interviewers in the reference screen) by keeping the 3 panel interviewers (`Nguyễn Thảo Vy`, `Phạm Minh Đức`, `Võ Hoàng Nam`) 100% separate from the applicants. Also rejected the template footer links (`© 2025 ClubFlow`, `Privacy Policy`, `Terms of Service`, `Support Center`) and all `"Verified"` labels.
By hand: Verified row-by-row in the browser with JavaScript disabled that all 8 shortlisted applications render statically without scripts, checked that `APP-101` and `APP-104` use distinct application IDs for the same student (`Student ID: 24120012`), and confirmed that `.table-scroll-wrapper` scrolls horizontally inside its own container at `360px` and `768px` without pushing the page width.

## 2026-11-07 — Responsive Overflow Audit, 44px Tap Targets, Contrast & W3C Nu HTML Validation Fixes (`schedule.html`, `styles.css`, `checks/`, `screenshots/`)
Tool: Antigravity (Gemini)
Asked for: Audit `schedule.html` and `styles.css` against `AGENTS.md` and fix any issues for a static JavaScript-disabled environment across `360px`, `768px`, and `1280px` viewports, checking page-level horizontal scroll, `.table-scroll-wrapper` isolation, `min-height: 44px` tap targets on all standalone `<button>` and `<a href>` elements, `>= 16px` body text, `>= 4.5:1` contrast, semantic landmarks, heading hierarchy, explicit `<label for="...">` bindings, and zero W3C Nu HTML Checker errors.
Kept: Kept the responsive grid breakpoints in `styles.css` (`@media (min-width: 768px)` at line 1065 and `@media (min-width: 1280px)` at line 1177), the WCAG AA+ high-contrast color tokens in `:root` (`#0f172a` primary text `17.4:1` on `#ffffff`, `#334155` secondary text `10.3:1`, `#475569` muted text `7.0:1`, `#1d4ed8` primary button `6.7:1` with `#ffffff`, `#9a3412` warning button `7.4:1` with `#ffffff`, `#78350f` warning banner text `10.5:1` on `#fffbeb`, `#14532d` proposed badge `10.9:1` on `#dcfce7`, and `#7f1d1d` conflict badge `9.8:1` on `#fee2e2`), and the `min-height: var(--tap-target-min)` (`44px`) sizing on `.nav-link`, `.breadcrumb-link`, `.btn`, and `.form-control` (commits `54fa89e`, `ef90884`, `cbb9c23`).
Changed: Caught and fixed two concrete issues during automated and manual verification (commit `54fa89e`): (1) At `1280px`, the Console overflow check caught `document.documentElement.scrollWidth` (`1827`) exceeding `document.documentElement.clientWidth` (`1265`) because `.page-actions-group` had `flex-shrink: 0` while containing the long `#confirm-guard-note` paragraph side-by-side with `.page-title-group` inside `.page-title-row`. Fixed this by unwrapping `.page-actions-group`, moving `<p id="confirm-guard-note" class="confirmation-guard-note">` directly below `.page-title-row` as a full-width callout inside `.page-header` (`schedule.html` lines 74–98), removing the dead `.schedule-page .page-actions-group` rule, and adding `min-width: 0` and `flex: 1 1 0%` to `.schedule-page .page-title-group` (`styles.css` lines 515–520, 1190–1192). (2) W3C Nu HTML Checker caught 2 errors where `aria-label` was placed on generic `<div>` elements (`<div class="user-profile-pill" aria-label="Signed-in user">` at line 25 and `<div class="footer-status-counts" aria-label="Roster status summary totals">` at line 630). Fixed both by removing the prohibited `aria-label` attributes from those `<div>` elements (`schedule.html` lines 25 and 629) so their visible text is announced naturally.
Rejected: Rejected fixing the `1280px` `.page-title-row` overflow by adding `overflow-x: hidden` to `.page-header` or `body` (strictly forbidden by `AGENTS.md`), and rejected shrinking font sizes below `1rem` (`16px`) or reducing button padding below `44px` height to fit elements.
By hand: Disabled JavaScript in Chrome DevTools and ran the required Console checks at `360px`, `768px`, and `1280px`: `document.documentElement.scrollWidth > document.documentElement.clientWidth` returned `false` at all three widths (`345 === 345` at `360px`, `753 === 753` at `768px`, and `1265 === 1265` at `1280px`), `[...document.querySelectorAll('body *')].filter(e => !e.closest('.table-scroll-wrapper') && e.getBoundingClientRect().right > document.documentElement.clientWidth)` returned `[]` at all three widths, and `[...document.querySelectorAll('button, a[href]')].filter(e => e.getBoundingClientRect().height < 44)` returned `[]`. Validated `schedule.html` against the W3C Nu HTML Checker (`validator.w3.org/nu`) confirming `0 errors` and `0 warnings` (`checks/validator-schedule.png`), captured `screenshots/schedule-360.png`, `screenshots/schedule-768.png`, and `screenshots/schedule-1280.png`, and inspected the DevTools Accessibility tree and contrast ratios.


## 2026-11-09 — Cross-Screen Form Control Width Fixes, `deviceScaleFactor: 1` Screenshots & Reproducible Verification (`styles.css`, `index.html`, `schedule.html`, `checks/`, `screenshots/`, `PROTOTYPE.md`, `brief.md`)
Tool: Antigravity (Gemini)
Asked for: Fix clipped `<select>` and `<input>` text in `styles.css` across `.schedule-page` (`#assigned-panelists`, `#active-rooms`, and `.toolbar-filters`) and `.campaign-page` (`.position-fields` `Role Title` and `Department / Team` inputs at `>= 48rem`), re-run automated headless Chrome verification with `javaScriptEnabled: false` and `deviceScaleFactor: 1` across `index.html`, `review.html`, and `schedule.html` at `360px`, `768px`, and `1280px`, recapture all 9 full-page screenshots at exact `360`/`768`/`1280` pixel widths, record W3C Nu HTML Checker (`validator.w3.org/nu`) and Console verification results in `checks/responsive-verification.md`, and update `brief.md`, `PROTOTYPE.md`, and `AI-LOG.md`.
Kept: Kept the shared `:root` design tokens and page-scoped architecture in `styles.css` (`@scope (body.campaign-page)`, `.review-page`, `.schedule-page`), all 9 full-page JavaScript-disabled screenshots captured at `deviceScaleFactor: 1` (`screenshots/index-360.png` `360×4049`, `screenshots/index-768.png` `768×2664`, `screenshots/index-1280.png` `1280×2491`, `screenshots/review-360.png` `360×4089`, `screenshots/review-768.png` `768×3012`, `screenshots/review-1280.png` `1280×1806`, `screenshots/schedule-360.png` `360×4742`, `screenshots/schedule-768.png` `768×3614`, `screenshots/schedule-1280.png` `1280×2660`), the W3C Nu HTML Checker outputs (`checks/validator-index.txt`/`.png`, `checks/validator-review.txt`/`.png`, `checks/validator-schedule.txt`/`.png`), and the machine-verifiable report in `checks/responsive-verification.md`.
Changed: Updated `.position-fields` in `styles.css` (lines 331–332) at `@media (min-width: 48rem)` from `repeat(3, minmax(0, 1fr))` to `repeat(2, minmax(0, 1fr))` with `.position-fields > .field:first-child { grid-column: 1 / -1; }` so `Role Title` (`#content-role`, `#event-role`, `#media-role`) spans the full row (`595px` available text width at `768px`, `825px` at `1280px` vs `184.2px` text width for `"Event Operations Coordinator"`). Updated `.schedule-page .parameters-grid` and `.schedule-page .toolbar-filters` in `styles.css` (lines 525–542, 551): at `768px` (`48rem`), `.form-field:nth-child(3)`, `.form-field:nth-child(4)` (`#active-rooms`), and `.form-field:nth-child(5)` (`#assigned-panelists`) span the full row (`grid-column: 1 / -1`, `653px` available text width vs `381.2px` text width) and `.toolbar-filters` stacks in 1 full-width column (`637px` available width for `#search-schedule`); at `1280px` (`80rem`), `#assigned-panelists` spans 2 columns (`grid-column: span 2`, `757px` available width vs `435.7px` text width) and `.toolbar-filters` uses `grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr)`. Integrated commits `09c911e` and `34d3c53` on `index.html` (`10/15/2026` opening date and `role="group"` on `<div>` elements with `aria-label`) so all three pages validate with `0 errors` and `0 warnings`, and updated `PROTOTYPE.md` to document all three integrated screens and the 6 required rubric sections.
Rejected: Rejected keeping 3 narrow columns on `.position-fields` at `768px` or half-width columns on `#assigned-panelists` and `.toolbar-filters` at `768px`, rejected high-DPI (`deviceScaleFactor > 1`) screenshots whose PNG widths did not match `360`/`768`/`1280`, and rejected leaving `PROTOTYPE.md` in its earlier single-screen draft state after integrating all three screens on `pa2`.
By hand: Ran headless Chrome (`--headless=new --force-device-scale-factor=1` with `Emulation.setScriptExecutionDisabled({ value: true })`) and the W3C Nu HTML Checker (`https://validator.w3.org/nu/`) across `index.html`, `review.html`, and `schedule.html` at `360px`, `768px`, and `1280px`; verified that `document.documentElement.scrollWidth > document.documentElement.clientWidth` returned `false` (`345/345`, `753/753`, `1265/1265`) on all 9 page/viewport combinations, overflowing elements outside `.table-scroll-wrapper` returned `[]`, standalone `<button>`/`<a href>` tap targets were all `>= 44px`, `input.scrollWidth <= input.clientWidth` passed on all form controls, and all 9 PNG headers in `screenshots/` had exact pixel widths of `360`, `768`, and `1280`.


## 2026-11-09 — Concise `<select>` Option Labels in `schedule.html`, `.parameters-grid` Refinement & 360px/768px/1280px Screenshot Recapture (`schedule.html`, `styles.css`, `screenshots/`, `checks/`, `PROTOTYPE.md`, `brief.md`)
Tool: Antigravity (Gemini)
Asked for: Shorten the `<select>` option labels on `#active-rooms` and `#assigned-panelists` in `schedule.html` while displaying the full room and panelist names in `.form-helper` so native `<select>` boxes never clip at `360px`, refine `.schedule-page .parameters-grid` in `styles.css` (1 column below `768px`, 2 columns at `768px` with `.form-field:last-child` spanning `1 / -1`, and 3 columns at `1280px` with `.form-field:last-child` spanning 2 columns), recapture `screenshots/schedule-360.png`, `screenshots/schedule-768.png`, and `screenshots/schedule-1280.png` at `deviceScaleFactor: 1` with JavaScript disabled, re-validate `schedule.html` with the W3C Nu HTML Checker (`0 errors`), and update `checks/responsive-verification.md`, `PROTOTYPE.md`, `brief.md`, and `AI-LOG.md`.
Kept: Kept the concise `<option>` labels in `schedule.html` (lines 218–234): `#active-rooms` (`"All 3 Rooms (A, B, C)"`, `"2 Rooms (A, B)"`, `"1 Room (Room A)"` with `.form-helper` `Active: Room A (Media Lab), Room B (Conf Rm), Room C (Studio)`) and `#assigned-panelists` (`"All 3 Department Panelists"`, `"2 Panelists (Content & Ops)"`, `"2 Panelists (Design & Ops)"` with `.form-helper` `Panelists: Nguyễn Thảo Vy, Phạm Minh Đức, Võ Hoàng Nam`), plus `.parameters-grid` responsive rules in `styles.css` (lines 475, 525–536) and the updated `deviceScaleFactor: 1` screenshots (`screenshots/schedule-360.png` `360×4742`, `screenshots/schedule-768.png` `768×3522`, `screenshots/schedule-1280.png` `1280×2660`).
Changed: Also shortened `#search-schedule`'s `placeholder` in `schedule.html` (line 265) from `"e.g., Lê Thu Hà, Nguyễn Thảo Vy, Room A..."` (`302.7px` wide) to `"Search name, room, or ID..."` (`189.7px` wide vs `229px` available width at `360px`) after visual inspection of `screenshots/schedule-360.png` showed the old placeholder clipping its last 5 characters at `360px`. Removed the `0.875rem` font-size override on `.schedule-page .form-control` at `@media (max-width: 48rem)` in `styles.css` so all `<input>` and `<select>` controls on `schedule.html` maintain the full `1rem` (`16px`) font size across all viewports.
Rejected: Rejected keeping 55-character `<option>` strings inside native `<select>` elements that cannot wrap text on a `360px` viewport, and rejected shrinking `<select>` font sizes below `1rem` (`16px`) at `360px`.
By hand: Visually inspected the recaptured `screenshots/schedule-360.png`, `screenshots/schedule-768.png`, and `screenshots/schedule-1280.png` at `deviceScaleFactor: 1` with JavaScript disabled to confirm that `"All 3 Rooms (A, B, C)"`, `"All 3 Department Panelists"`, and `"Search name, room, or ID..."` render completely inside their controls with zero truncation at all three widths (`143px / 253px`, `185.3px / 253px`, and `189.7px / 229px` at `360px`), while the full room and panelist names wrap cleanly in `.form-helper` below; re-ran the live W3C Nu HTML Checker (`https://validator.w3.org/nu/`) on `schedule.html` confirming `0 errors` and `0 warnings` (`checks/validator-schedule.txt` and `checks/validator-schedule.png`).

## PA#3

### November 26, 2026 — Read the team plan and implement G0–G2

**Tool** Codex

**Asked for** Identify the scope for student 24127107, summarize the mandatory gates, choose the G0 design and implement G0–G2 in the existing checkout.

**Kept** The team plan's ownership and contract-first ordering, separate PA#3 app boundary, shared campaign timeline and independent A01/A02 records. The mock uses one Node process, in-memory state and four response modes.

**Changed** The design review surfaced stale assignments after setup or screening changes. The mock now marks the schedule unsaved and revalidates the current shortlist and constraints. A partial-overlap test uses 09:00–09:20 and 09:10–09:30 to confirm the assignment guard checks intervals. Used a mock-local phase advance action so submissions survive closing and interview completion.

**Rejected** A separate reset for each demo phase would have discarded the session in the middle of the story. Used one advancing clock instead.

**By hand** No manual code edits or browser checks recorded. Codex ran the integration commands in checks/pa3/README.md.

### November 26, 2026 — Recheck supplied course materials

**Tool** Codex

**Asked for** Read the rubric, checker and checker README added to the repository folder.

**Kept** The supplied course checker and README unchanged in tools/. Verified both copies matched their supplied SHA-256 hashes.

**Changed** Reading the checker exposed two mismatches in the initial contract draft. The endpoint index omitted the /api prefix, and several response examples showed subsets even though the checker matches every field name. Expanded the examples and corrected the endpoint table before committing the implementation. Added failed publication and Unassigned examples and ran the full checker.

**Rejected** Characterizing the three PDF/CSV body notes as JSON value mismatches. The official README allows no response body in non-JSON examples, and the HTTP tests separately check those downloads.

**By hand** Phúc supplied the original files. The course checker transcript records 46/46 examples, 30/30 endpoint coverage and zero FAIL lines.

### November 26, 2026 — PA#3 client foundation

**Tool** Codex

**Asked for** Finish the missing foundation after G2 so the team can connect its screens to the existing mock.

**Kept** The G0 integration contract. The client is under client/, calls relative /api endpoints, and shares one AuthContext, request helper and route catalog.

**Changed** A unit test caught a normalized return path that could start with two slashes. The return-path guard now checks the normalized path. A Chrome smoke test caught the sign-out navigation being overtaken by a protected-route redirect. The layout now schedules the auth and navigation updates in the same transition and the smoke test passed on rerun.

**Rejected** None.

**By hand** No manual browser checks recorded. Automated checks and their results are in checks/pa3/phuc/client-foundation.md.

### November 26, 2026 — C1 public campaign

**Tool** Codex

**Asked for** Implement C1–C3, follow the G0–G2 agreements, and keep each step in its own commit.

**Kept** The existing public campaign endpoint and the Applicant return-path design. Used API data for all campaign copy, position data and dates.

**Changed** Added the campaign page and accessible Apply links. The protected handoff preserves the selected position until the C5 form is integrated.

**Rejected** None.

**By hand** Reviewed the tablet campaign capture. The Chrome, Nu and Node results are recorded in checks/pa3/phuc/c1-campaign.md.

### November 26, 2026 — C2 sign-in and role routing

**Tool** Codex

**Asked for** Complete the sign-in, role access and route behavior in C2.

**Kept** The shared AuthContext, session restoration and sign-out behavior from the foundation.

**Changed** Added field validation, cancellation when navigating away, and a guard against duplicate login submission. Registered feature pages can supply a label for their role home.

**Rejected** None.

**By hand** No manual interaction recorded. Chrome checked all four accounts and mocked response modes. The results are in checks/pa3/phuc/c2-auth.md.

### November 26, 2026 — C3 first publication

**Tool** Codex

**Asked for** Build the campaign editor and implement the agreed first-publication demonstration.

**Kept** The default seeded startup for the checker and direct A01/A02 URLs. Reused the existing campaign endpoints and editor and publishing rules from the contract.

**Changed** Added an opt-in empty startup and tested it first. The test initially received a published fixture where it expected null. Added first-run state loading and verified the sequence through published outcomes. The client handles save, private preview, publish, field errors, demo transitions and read-only after confirmation.

**Rejected** Using only the pre-published campaign for the first-creation demonstration. The first-run scenario exercises creation while the default seed remains available for checks.

**By hand** Reviewed the 360 px campaign editor capture and the checker notes. The automated browser, Nu and mock results are recorded in checks/pa3/phuc/c3-campaign.md.

### November 27, 2026 — PR #19 integration

**Tool** Codex

**Asked for** Resolve the active merge conflicts between Phúc and pa3.

**Kept** The C1–C3 campaign and auth routes alongside the Applicant, Review, Results and Notifications features from pa3. Preserved first-run and per-application publication in the contract index.

**Changed** Connected the real Apply route and its sign-in return. The initial checker and mock tests caught stale demo passwords. Synchronized the examples and fixtures and updated the first-run test to publish both applications individually.

**Rejected** None.

**Verification** Vite built successfully, all 18 client tests and all 3 mock scenarios passed, and the course checker accepted 49/49 examples for 30/30 endpoints. Headless Chrome confirmed that C1 reaches the real C5 form after sign-in, C3 links to C7, and both role homes retain their application and results links.

---

### Member 3 (Trọng — 24127311) — PA#3 Implementation Log

### November 26, 2026 — Implement Step C4 Interview Setup (`client/src/api/interviewSetup.js`, `client/src/features/interview-setup/`, `client/src/app/routes.jsx`)

**Tool** Antigravity (Gemini)

**Asked for** Implement Step C4 (Interview Setup) for ClubFlow PA#3 owned by Nguyễn Hải Trọng (`24127311`) under `client/src/api/interviewSetup.js` and `client/src/features/interview-setup/`, wire `/executive/interview-setup` into `client/src/app/routes.jsx` for the `Executive` role only without modifying `docs/api/` or `mock/`, support loading/saving interview setup, client and server (`400`) field validation with `aria-invalid`/`aria-describedby`, post-confirmation (`409 SCHEDULE_LOCKED`) read-only mode, all four mock modes (`normal`, `slow`, `error` + Retry, `empty`), and responsive/semantic requirements at `360px`, `768px`, and `1280px`.

**Kept** Kept `client/src/api/interviewSetup.js` calling only documented relative `/api/interview-setup` (`GET` and `PUT`) via `request` in `client/src/api/http.js`. Kept `InterviewSetupPage.jsx` and locally scoped `interviewSetup.css` using `:root` tokens and the spacing scale (`--space-1` through `--space-7`), explicit `<label htmlFor="...">` bindings on every `<input>` and `<select>`, `<fieldset>`/`<legend>` groupings for interviewer positions, availability windows, and active rooms, client-side validation and API `400` field error mapping (`aria-invalid` and `aria-describedby`), input retention on error, pending submit disable, in-place UI update from the `PUT /api/interview-setup` response without `window.location.reload()`, read-only lock upon `409 SCHEDULE_LOCKED`, and `LoadingState`/`ErrorState`/`EmptyState` handling across all four mock modes.

**Changed** During contract inspection of `docs/api/03-interview-setup.md`, noted that `GET /api/interview-setup` returns `catalog: { windows, rooms, interviewers }` and `setup.interviewers[*].positionIds` without a separate `catalog.positions` array or a read-time `confirmed` flag. Rather than editing `docs/api/` or `mock/` or hardcoding position records, implemented `extractPositionOptions` to derive and retain selectable position IDs dynamically from the API payload (`catalog.positions` if provided plus distinct `setup.interviewers[*].positionIds`) while resetting to `0` items in `empty` mode. During manual visual inspection of `/executive/interview-setup`, caught `-- Chọn thời lượng --` clipping slightly under the dropdown arrow when `.interview-setup__fields-grid` used 4 columns at `1280px`; shortened the placeholder option to `Chọn thời lượng`, added `var(--space-6)` right padding on `.interview-setup .form-field select`, and kept `.interview-setup__fields-grid` at a 2-column layout from `768px` upward.

**Rejected** Rejected calling endpoints outside `docs/api/03-interview-setup.md` or hardcoding fallback campaign position IDs/titles in React, rejected placing `aria-invalid` on `<fieldset>` containers (placing `aria-invalid` directly on `<input>` and `<select>` controls so W3C Nu HTML validation passes with `0 errors`), and rejected using `window.location.reload()` after `PUT /api/interview-setup` or `Retry`.

**By hand** Ran `git diff -- docs/api mock` (confirming zero edits to contract or mock), `npm --prefix client test` (`4/4` passing), `npm --prefix client run build` (clean production bundle in `client/dist/`), and headless Chrome verification against `node mock/server.mjs` and `vite preview` across `normal`, `slow`, `error` (+ Retry recovery without reload), and `empty` modes, plus `360px`, `768px`, and `1280px` overflow/tap-target checks, W3C Nu HTML validation on rendered HTML (`0 errors`, `0 warnings`), and Chrome DevTools Accessibility tree inspection.

### November 26, 2026 — Implement Steps C8 Interview Scheduling & C9 Approve & Confirm Schedule (`client/src/api/schedules.js`, `client/src/features/scheduling/`, `client/src/app/routes.jsx`)

**Tool** Antigravity (Gemini)

**Asked for** Implement Steps C8 (Interview Scheduling) and C9 (Approve & Confirm Schedule) for ClubFlow PA#3 owned by Nguyễn Hải Trọng (`24127311`) under `client/src/api/schedules.js` and `client/src/features/scheduling/`, wire `/executive/schedule` into `client/src/app/routes.jsx` for the `Executive` role only without modifying `docs/api/` or `mock/`, support draft generation, summary cards and table footer counts strictly from API data, submit-based search/filter toolbar without per-keystroke requests, schedule table inside a dedicated horizontal scroll wrapper (`overflow-x: auto`), row actions (`Edit`, `Resolve`, `+ Assign Slot`), `Save Changes`, CSV export (`GET /api/schedule/export`), C9 pre-confirmation summary, confirmation guard errors naming blocking applications, post-confirmation `Confirmed` read-only mode, all four mock modes, and responsive/semantic checks at `360px`, `768px`, and `1280px`.

**Kept** Kept `client/src/api/schedules.js` calling only documented relative `/api/schedule*` endpoints from `docs/api/06-schedules.md` (`GET /api/schedule`, `POST /api/schedule/generate`, `PUT /api/schedule/assignments/:id`, `POST /api/schedule/save`, `POST /api/schedule/confirm`, `GET /api/schedule/export`) via `client/src/api/http.js`. Kept `InterviewSchedulePage.jsx` and `interviewSchedule.css` with API-derived summary cards (`Shortlisted`, `Proposed`, `Conflict`, `Unassigned`), conflict alert banner naming overlapping applications/resources, parameter and row-assignment forms with client validation and API `400` field error mapping (`aria-invalid` and `aria-describedby`), submit-triggered search/status filtering, `.schedule-page__table-wrapper` horizontal scrolling isolation, pre-confirmation summary, and `Confirmed` read-only state.

**Changed** Live W3C Nu HTML Checker validation on the rendered `/executive/schedule` DOM caught 1 HTML error: `The "aria-labelledby" attribute must not be specified on any "div" element unless the element has a "role" value other than ... "generic"` on `<div aria-labelledby="schedule-summary-heading">` (`InterviewSchedulePage.jsx`). Removed the redundant `aria-labelledby` attribute from that plain `<div>` wrapper and re-ran W3C Nu HTML Checker confirming `0 errors` and `0 warnings`. Also noted two contract/foundation details without editing `docs/api/`, `mock/`, or `client/src/api/http.js`: (1) `GET /api/schedule` does not include a separate catalog of configured room/interviewer IDs (e.g. `R202` before assignment), so the row assignment editor uses labeled text inputs paired with dynamic quick-pick chips accumulated from `schedule.rows` rather than hardcoding domain IDs or calling `/api/interview-setup`; (2) `client/src/api/http.js` does not copy `error.applicationIds` onto `ApiError`, so `handleConfirmSchedule` reads `error.applicationIds` when present and falls back to `schedule.rows.filter(r => r.status !== "Proposed")` to list blocking `Conflict`/`Unassigned` applications by ID, applicant name, position, status, and reason.

**Rejected** Rejected hardcoding room/interviewer options (`U-CONTENT`, `U-COMMS`, `R201`, `R202`) or calling endpoints outside `docs/api/06-schedules.md`, rejected firing API requests on every search input keystroke, rejected applying `overflow-x: hidden` to page containers, and rejected using `window.location.reload()` after schedule mutations or `Retry`.

**By hand** Ran `git diff -- docs/api mock` (`0` edits to contract or mock), `npm --prefix client test` (`4/4` passing), `npm --prefix client run build` (clean production bundle in `client/dist/`), and headless Chrome end-to-end verification across `normal`, `slow`, `error` (+ `Retry` without page reload), and `empty` (`0` counts) modes, verifying `409 NO_SHORTLIST`, client and server (`400`) parameter and assignment validation, `A01`/`A02` applicant overlap conflict detection (`"Overlapping applicant."`), clearing an assignment to `Unassigned` (`"No slot has been selected."`), C9 refused confirmation while open and while `A02` is `Unassigned`, `+ Assign Slot`, `Save Changes`, `GET /api/schedule/export` CSV download, C9 confirmation to `Confirmed` read-only state, `360px`/`768px`/`1280px` overflow and `44px` tap-target checks, and live W3C Nu HTML Checker validation (`0 errors`, `0 warnings`).

### November 27, 2026 — Post-merge Integration Alignment, Step C10 Interviewer Assessments & Full C4/C8/C9/C10 Self-Check (`client/src/api/assessments.js`, `client/src/features/interviewer/`, `client/src/app/routes.jsx`, `client/tests/trong-features.test.js`, `checks/pa3/trong/`, `screenshots/pa3/trong/`)

**Tool** Antigravity (Gemini)

**Asked for** Perform a read-only alignment audit after syncing `origin/pa3` into branch `Trọng`, apply the 4 integration adjustments (`homeLabel` on C4 and C8–C9 routes, `createReviewRoutes({ scheduleAvailable: true })` in `routes.jsx`, and `GET /api/campaign` published positions/lock loading in C4 for `MOCK_SCENARIO=first-run`), implement Step C10 (`client/src/api/assessments.js`, `client/src/features/interviewer/`, and `interviewerRoutes` in `client/src/app/routes.jsx`), add unit tests in `client/tests/trong-features.test.js`, and run full browser/W3C Nu/4-mode verification with reproducible evidence under `checks/pa3/trong/` and `screenshots/pa3/trong/`.

**Kept** Kept `client/src/api/assessments.js` calling only documented relative endpoints (`GET /api/interviews/mine`, `GET /api/interviews/:id`, `POST /api/interviews/:id/assessment`, `GET /api/applications/:id/cv` as `blob`) via `client/src/api/http.js`. Kept session-isolated `AssignedInterviewsPage` and `InterviewDetailPage` keyed by `JSON.stringify([user?.id, token])` / `[user?.id, token, id]`, `useResource` data loading, CV PDF download with isolated error handling, `FormField` (`as="select"` and `as="textarea"`) assessment validation (`score` integer `1..5`, trimmed `feedback` `1..2000` chars) with `aria-invalid`/`aria-describedby`, `409 INTERVIEW_NOT_FINISHED` input retention, `409 ASSESSMENT_EXISTS` refresh, `201 Created` in-place read-only transition without `window.location.reload()`, and `403`/`404` detail guards.

**Changed** Caught and fixed two real layout issues when visually inspecting the captured `1280px` screenshots (`c4-interview-setup-1280.png`, `c8-c9-schedule-1280.png`, `c10-interviews-1280.png`): (1) because `client/src/shared/styles.css` is imported after `App.jsx` in `main.jsx`, single-class `.interview-setup`, `.schedule-page`, and `.interviewer-page` rules had the same `(0,1,0)` specificity as `.panel { max-width: 48rem; }` and remained constrained to `48rem`; raised specificity cleanly without `!important` using `.panel.interview-setup`, `.panel.schedule-page`, and `.panel.interviewer-page { max-width: 100%; }`; (2) `body { overflow-wrap: anywhere; }` caused the 9-column schedule table inside `.schedule-page__table-wrapper` to break headers and badges mid-word (`Ngà/y`, `Prop/osed`); set `min-width: 60rem` on `.schedule-page__table` with `overflow-wrap: break-word` on cells and `white-space: nowrap` on headers/buttons so columns render cleanly and scroll horizontally inside `.schedule-page__table-wrapper`, and kept `.interviewer-page__list .interviewer-page__meta` at 2 columns inside list cards at `1280px`. Rebuilt and visually re-verified the recaptured screenshots.

**Rejected** Rejected modifying `docs/api/`, `mock/`, root PA#2 files, or teammates' feature folders, rejected using `!important` to override `.panel` width, rejected exposing Executive internal notes (`CONFIDENTIAL_EXEC_NOTE_XYZ`) to Interviewers, and rejected reusing stale session state across account switches between `int-content` and `int-comms`.

**By hand** Visually inspected the rendered PNG screenshots in `screenshots/pa3/trong/` (`c4-interview-setup-1280.png`, `c8-c9-schedule-1280.png`, `c10-interviews-1280.png`, `c10-interview-detail-360.png`) before and after the CSS cascade/table-wrapping fix, and ran `git diff -- docs/api mock` (empty), `npm --prefix client test` (`22/22` passing), `npm --prefix client run build`, headless Chrome verification across all 4 owned routes and 4 mock modes (`normal`, `slow`, `error` + Retry, `empty`), `360px`/`768px`/`1280px` overflow and `44px` tap-target checks, and live W3C Nu HTML Checker validation (`0 errors`, `0 warnings`), recording full results in `checks/pa3/trong/c4-c8-c9-c10-checks.md` and `checks/pa3/trong/trong-verification-summary.json`.

### November 28, 2026 — Address Branch Review Feedback (`client/src/api/http.js`, `client/src/features/scheduling/InterviewSchedulePage.jsx`, `FRONTEND.md`, `client/tests/trong-features.test.js`)

**Tool** Antigravity (Gemini)

**Asked for** Fix two review feedback items on branch `Trọng` without editing `docs/api/`, `mock/`, root PA#2 files, or teammates' feature folders: (1) preserve `applicationIds` (and any extra contract error details) in `client/src/api/http.js` so C9 confirmation blocks for unscreened applications display the exact blocking IDs in `InterviewSchedulePage.jsx`; (2) update `FRONTEND.md` so C4 and C8–C10 reflect their integrated status rather than pending.

**Kept** Kept the existing `ApiError` properties (`status`, `code`, `message`, `fields`) and all teammates' routes, tests, and `FRONTEND.md` documentation conventions intact.

**Changed** Updated `ApiError` and `request()` in `client/src/api/http.js` to copy extra documented error details (such as `applicationIds`) onto the thrown `ApiError` without overwriting built-in properties. Updated `InterviewSchedulePage.jsx` to display a clear summary line (`Hồ sơ đang chặn xác nhận: <IDs>`) and `44px`-tall `.button.button--quiet` links (`Duyệt hồ sơ <ID>`) to `/executive/applications/<id>` for unscreened blocking applications returned in `error.applicationIds`. Updated `FRONTEND.md` (`## Routes` and `## Not done`) to mark C4, C8–C9, and C10 as registered and linked from their role homes and handoff screens. Added a unit test in `client/tests/trong-features.test.js` asserting that `confirmSchedule()` preserves `error.applicationIds = ["A02"]` on `409 CONFIRMATION_BLOCKED`.

**Rejected** Rejected modifying `docs/api/` or `mock/`, and rejected rendering bare inline `<a>` links inside the confirmation error banner that would be shorter than `44px` at `360px`.

**By hand** Ran `git diff -- docs/api mock` (empty), `npm --prefix client test` (`23/23` passing), `npm --prefix client run build`, and a headless Chrome check at `360px` with `A01` shortlisted and `A02` unscreened confirming that `POST /api/schedule/confirm` renders `"Review every application before confirmation."`, `"Hồ sơ đang chặn xác nhận: A02"`, and a `>= 44px` link to `/executive/applications/A02` with zero horizontal overflow.




### Member 2 (Hoàng Quang Trung — 24127576) — PA#3 Implementation Log

Dates use Vietnam time. The original Agent Code prompts are in [Trung’s section of the prompt brief](brief.md#pa3--hoàng-quang-trung-24127576).

#### November 26, 2026 — C11 G1 contract amendment (`e08a3e0`)

**Tool** Codex (Agent Code).

**Asked for** Draft a read-only contract amendment for per-application publication, preserve the default-seed checker sequence, and identify compatibility changes before implementation.

**Kept** The draft records and publishes only eligible shortlisted applications with a confirmed interview and a submitted assessment. The examples save A01 and A02 as drafts, publish A01, check that A02 remains unpublished, retry A01 with the original timestamp, and show one A01 notification. A03 remains CV-rejected.

**Changed** The reviewed amendment replaced batch publication with `POST /api/applications/:id/result/publish`, returning one `{result}`. It updated the endpoint index, documented eligibility conflicts and idempotent retries, and retained the historical entries in both change logs. The contract was committed separately before the mock.

**Rejected** The prior batch publication endpoint and the former final Fail and notification for a CV-rejected application were superseded by the team’s C11 decision.

**Agent Code verification** Parsed the draft in memory with the course checker’s example-pairing and endpoint-index logic. All 10 C11 pairs were recognized and indexed. Source review established that screening, schedule confirmation, and both assessments precede those examples without a reset. HTTP replay and mock integration tests were not run on this read-only draft.

**By hand** Lead independently checked the diff against `pa3` at `c0ca994`, including the order, JSON structure, and index coverage of the 10 examples. That review was a contract check. HTTP replay followed in the mock slice.

#### November 26, 2026 — C11 mock implementation (`671edc5`)

**Tool** Codex (Agent Code).

**Asked for** Implement the reviewed C11 contract in the mock handler and extend its existing integration coverage.

**Kept** Result recording and publication share eligibility checks in contract order. Publishing A01 leaves A02’s draft private. Concurrent and repeated A01 requests preserve the original timestamp and yield one notification. A03 remains `Rejected` without a final result.

**Changed** Added a regression that failed against the old mock with `404 ROUTE_NOT_FOUND`, then implemented the application-scoped route and eligible list. The reviewed change was limited to `mock/routes/results.mjs` and `mock/tests/server.test.mjs`.

**Rejected** Removed the obsolete batch route. The original course checker was retained.

**Agent Code verification** `node --test mock/tests/server.test.mjs` passed 2/2. On a fresh default-seed normal mock, the original `node tools/contract-check.mjs` passed 49/49 examples covering 30/30 endpoints. A separate fresh normal run with `--strict-values` passed all 10 C11 examples and 46/49 overall. Its three failures were existing omitted-body notes promoted to failures for the CV PDF, screening CSV, and schedule CSV. Those downloads returned HTTP 200. The HTTP integration flow exercised the unconfirmed schedule guard. It did not inject an inconsistent confirmed schedule with a missing assignment.

**By hand** Lead independently reran both integration tests and the course checker, confirmed 49/49 with 30/30 endpoints, and observed the same three strict-mode download failures with all 10 C11 cases passing.

#### November 26, 2026 — C5 Apply and C6 My Applications (`634cea4`)

**Tool** Codex (Agent Code).

**Asked for** Build Applicant-only application submission, list, and detail routes against the reviewed API, including validation, duplicate handling, and authenticated CV access.

**Kept** The submitted application ID controls navigation. A new valid submission returns `201`. A duplicate returns `200` and opens the existing application even after closure. C6 displays confirmed interviews and published results from the API and keeps CV rejection distinct from a final Fail.

**Changed** Added an Applicant-home entry because the public C1 campaign screen was absent on this base. A browser assertion initially sampled the slow-mode loading state too early. The rerun waited for the loading element. The implementation stayed within the Applicant feature, API module, route registration, and tests.

**Rejected** No additional implementation was rejected during review.

**Agent Code verification** `npm --prefix client test` passed 8/8 and `npm --prefix client run build` succeeded. Chromium checked sign-in return, role denial, reload and Back, separate A01/A02 details, valid 300-word submission and duplicate-click prevention, and rejection of 301 words, invalid PDFs, and PDFs over 5 MiB. A real closed-window `409` retained all inputs including the file. An injected contract-shaped `400` exercised dotted field errors. Chromium also checked authenticated PDF download and URL cleanup, confirmed and published visibility, and absence of Executive notes. All four mock modes and 15 route/width combinations at 360, 768, and 1280 px were checked, along with accessible labels, keyboard order, and in-place Retry. Rendered Nu and switching between two Applicant accounts were not verified.

**By hand** Lead independently reran 8/8 client tests and the build and checked Chromium sign-in return, A01/A02 separation, CV download, 300/301-word boundaries, A03 creation, duplicate A01, closed-window retention, and overflow at the three widths. After the C1 link landed, Lead separately verified Visitor Apply → sign-in → C5 and that C6 listed both applications on the `3265f7c` first-run integration.

#### November 26, 2026 — C7 Executive Application Review (`43dc102`)

**Tool** Codex (Agent Code).

**Asked for** Build the Executive review list and detail routes with API totals, URL-backed search and paging, complete CSV export, per-application decisions and notes, and a confirmed-schedule lock.

**Kept** The list and inline detail can be read together. Search, filter, sort, and page survive open, close, Back, and reload. CSV exports all matches regardless of the visible page. Screening and notes affect only the selected application, and a note can be cleared.

**Changed** An edited note is saved atomically with its screening decision. The initial browser assertion could sample the previous panel during navigation. Scoping it to the newly selected application made the rerun pass. At slice review, the scheduling handoff appeared after shortlisting with an explanation because Trọng’s route was absent. Integration later enabled the link.

**Rejected** No additional implementation was rejected during review.

**Agent Code verification** Client tests passed 10/10 and the production build succeeded. Chromium checked the Executive guard, URL history, campaign totals, paging, filtered CSV, authenticated PDF, distinct A01/A02 decisions and notes, and note clearing. A simulated `400` and a real stale-state `409 SCHEDULE_LOCKED` preserved the draft. Reload showed read-only state after confirmation. Normal, slow, error, and empty modes passed, including stale list/detail cancellation and in-place Retry. At 360 and 768 px the list and detail stacked, and at 1280 px they were side by side. Label, keyboard, tap-target, and overflow checks passed. Rendered Nu was not verified on this slice.

**By hand** Lead independently reran 10/10 client tests and the build. Chromium review covered all four modes and the three widths, filter/page persistence, export across pages, A02 changes leaving A01 intact, and preservation of a draft note when the confirmed schedule blocked a write.

#### November 27, 2026 — C11 client results and notifications (`c2700aa`)

**Tool** Codex (Agent Code).

**Asked for** Add guarded Executive results and Applicant notifications routes using the per-application publication contract and link notifications to the correct C6 detail.

**Kept** Each Executive row tracks its saved and unsaved decisions separately. Publication requires an assessment and a saved decision matching the current selection. Pending, unassessed, and published rows prevent the applicable writes. The Applicant receives published outcomes linked by application ID.

**Changed** Updated the C11 route documentation to the per-application endpoint and added signed-in home links. An initial browser assertion matched both a rendered outcome and a select option. The corrected selector targeted the rendered outcome and the full rerun passed.

**Rejected** No additional implementation was rejected during review.

**Agent Code verification** Client tests passed 12/12 and the production build succeeded. Chromium checked the two role guards and sign-in return paths, no results before confirmation, awaiting-assessment state, duplicate-click prevention, and draft retention on a simulated failed save. A simulated lost reply after publishing A01 exercised a real retry. The original timestamp and one A01 notification were preserved. A02 remained private until its independent Fail publication, and both notifications opened their matching C6 details. A03 stayed outside C11. Normal, slow, error, and empty modes passed, including cancellation of an abandoned read and mutation, Retry without page reload, and keyboard, label, tap-target, and overflow checks at all three widths. C8–C10 prerequisites were prepared through documented mock APIs because those screens were absent on this base. Rendered Nu and isolation between two Applicant accounts were not verified.

**By hand** Lead independently reran 12/12 client tests and the production build. Chromium verified failed-save retention, per-application publication, A02 remaining a draft after A01 publication, the matching C6 notification link, and A03 exclusion. Lead also exercised four modes and checked overflow at the three widths with API-prepared prerequisites.

<a id="pa3-integrated-walkthrough-a3f439f"></a>

#### November 28, 2026 — Lead’s integrated Chromium walkthrough (`a3f439f`)

**Tool** Codex (Lead), headless Chromium via Playwright, Vite preview, and the project mock.

**Asked for** Verify C1–C11 on the integrated `pa3` revision after the C1 Apply and C7 scheduling handoffs landed.

**Kept** Lead used one fresh mock process with `MOCK_SCENARIO=first-run` and `MOCK_MODE=normal`. The roles had separate browser contexts sharing the same mock state. All state changes went through the UI.

**Changed** An early harness attempt matched an application ID in both its row and the overlap warning. The successful run targeted the application-ID cell. The application code required no change for that retry.

**Rejected** The first harness attempt was superseded by the corrected full run.

**By hand** Lead built a snapshot with `npm --prefix client run build` and observed C1–C11 pass. Student A returned to C5 after sign-in and submitted A01, A02, and A03. Duplicate Content opened A01. C7 screened the applications and opened scheduling. C9 identified pending, overlapping, and unassigned blockers before confirmation. C10 checked assessment timing and interviewer access. After separate C11 publications, Student A saw the matching outcome and notification for each application. CV-rejected A03 remained outside C11.

**Evidence and limits** The entry above records Lead’s run on `a3f439f`. See [Phúc's committed walkthrough and verification](checks/pa3/phuc/final-validation.md) for a separate run on `4644c36`. Lead's run did not repeat all mock modes, all route/viewport pairs, rendered Nu, or the default-seed contract checker.

#### November 29, 2026 — C7 coordinated Retry (base `1d5c6ae`)

**Tool** Codex (Agent Code), with a headless Chromium regression check against isolated mock processes.

**Asked for** Implement Phase 1 of Lead’s dispatched handoff. Any visible C7 Retry should recover the failed schedule, screening list, and selected detail reads together. Successful and pending reads should continue as before. Add the enabled scheduling link’s spacing wrapper and update Trung’s documentation. The exact dispatch is recorded in [the prompt brief](brief.md#november-29-2026--c7-retry-and-documentation-phase-1). Phase 2 was completed subsequently on `pa3`.

**Kept** The existing role guard, detail `403` and `404` behavior, URL filters, abort handling, and mutation-driven refresh. PDF and CSV retain their own download retry.

**Changed** Before the fix, restarting the error mock and clicking schedule Retry recovered only the schedule. The list and selected detail remained in error. The review page now coordinates the three reads, and the enabled C8 link uses the same `review-handoff` wrapper as the unavailable state.

**Rejected** A page refresh or unconditional refetch would have restarted successful and pending reads. Recovery is limited to the current failed, retryable reads.

**Agent Code verification** `npm.cmd --prefix client test` passed 23/23, and `npm.cmd --prefix client run build` succeeded. Chromium at `/executive/applications/A01` exercised the schedule, screening list, and A01 detail Retry buttons from three fresh error states. Each run produced three initial HTTP 500s, then one HTTP 200 per read after restarting only the same-port mock in normal mode and clicking one button. The list and A01 detail became visible, schedule status enabled editing, and the original document and filter URL were retained. Additional cases left a successful list and a pending, forbidden, or missing detail read alone, exercised PDF and CSV Retry, verified the mutation refresh and C8 wrapper, and confirmed that closing the drawer aborts its pending detail read. The pending-read harness needed a persistent interceptor before it could hold the request reliably. The contract and mock diff was empty. Nu and the full release walkthrough were outside this check.

**By hand** Lead reviewed the seven-file diff, reran the 23 client tests and production build, and independently verified all three Retry buttons in headless Chromium at /executive/applications/A01?q=A01. Each click recovered the three failed reads with one HTTP 200 per read, restored the list and detail, and enabled note editing. The document and filtered URL stayed in place.

#### November 28, 2026 — Phúc's final walkthrough and checks (`4644c36`)

**Tool** Codex, headless Chrome via Playwright, Vite preview, and the project mock.

**Asked for** Verify the integrated PA3 flow and rerun the original checker from a fresh mock.

**Kept** The course checker, API contracts and application code. The browser run kept one first-run mock from the empty campaign through per-application publication. The checker used a separate fresh default seed.

**Changed** Linked the recorded walkthrough, browser evidence and default-seed checker output in FRONTEND.md.

**Rejected** None.

**Verification** Ran the production build, 23/23 client tests, 3/3 mock scenarios and the original checker with 49/49 passing examples. Chrome completed the C1–C11 path with four accounts and checked 19 direct routes. Results are recorded in `checks/pa3/phuc/final-validation.md`.

#### November 28, 2026 — Phúc's peer review of Trọng (`4644c36`)

**Tool** Codex and headless Chrome via Playwright.

**Asked for** Review Trọng's C4 and C8–C10 in the integrated PA3 build.

**Kept** The feature code and mock unchanged.

**Changed** Recorded the review cases and limitations in `checks/pa3/phuc/final-review.md`.

**Rejected** None.

**Verification** Checked 12 layout cases, confirmation blockers, post-confirmation write locks, assigned-only interviews and PDF access, internal note privacy, and assessment timing. Nu, Accessibility tree inspection and release packaging were outside this run.

#### November 28, 2026 — Trọng's peer review of Trung (`4644c36`) and PA#3 release documentation (`brief.md`, `SELF_ASSESSMENT_REPORT.md`)

**Tool** Antigravity (Gemini), headless Chrome, and live W3C Nu HTML Checker.

**Asked for** Perform a read-only peer review of Trung's C5/C6, C7, and C11 features (with focus on C7 → C8 and C10 → C11 handoffs) and record evidence in `checks/pa3/trong/review-trung-c5-c6-c7-c11.md`; then update `brief.md` with Trọng's PA#3 prompts and rewrite `SELF_ASSESSMENT_REPORT.md` for PA#3 grounded strictly in verified repository files and test outputs.

**Kept** Preserved all teammates' source code, `docs/api/`, `mock/`, `client/src/`, `brief.md` sections for Phúc and Trung, and all committed check/screenshot files unchanged.

**Changed** Verified Trung's C5/C6, C7 → C8, and C10 → C11 flows end-to-end in Chromium and W3C Nu (`0` errors/warnings across 6 rendered screens, `0` blocking defects, 2 minor non-blocking CSS polish notes recorded in `checks/pa3/trong/review-trung-c5-c6-c7-c11.md`). Appended Trọng's chronological PA#3 prompts to `brief.md` and replaced the PA#2 `SELF_ASSESSMENT_REPORT.md` with an honest PA#3 self-assessment (`96 / 100`) citing every verified artifact and explicitly deducting for missing `screenshots/pa3/trung/` / `checks/pa3/trung/` captures and the pending ZIP extraction check.

**Rejected** Rejected claiming `100 / 100` or fabricating missing teammate screenshots/checks; kept deductions candid and traceable to files on disk.

**By hand** Verified on `pa3` HEAD (`7d89b08`): `git diff -- docs/api mock client/src` (empty), `npm --prefix client test` (`23/23` passed), `npm --prefix client run build` (`92` modules built), `node --test mock/tests/server.test.mjs` (`3/3` scenarios passed), and programmatic existence verification of every file path cited in `SELF_ASSESSMENT_REPORT.md`.

#### November 29, 2026 — Documentation audit (`de9d9f7`)

**Tool** Codex.

**Asked for** Verify the team's feedback about evidence links, route names and prompt fidelity, and correct the self-assessment with the course rubric.

**Kept** The application, mock, API contracts, original user messages and recorded test evidence.

**Changed** Replaced a missing evidence reference with the committed walkthrough, added team evidence links, documented concrete route examples, removed four reconstructed Phúc prompt blocks, and added the client contract boundary to AGENTS.md. Updated the assessment baseline and reserved one commit-history point because final evidence was regrouped after review and pre-request checkpoints were not verified for every task.

**Rejected** Claiming a revision from the feedback image as the assessment baseline before it was present on `pa3`.

**Verification** On `de9d9f7`, the client tests passed 23/23, Vite built 92 modules, mock tests passed 3/3, and the original default-seed checker passed 49/49 examples and covered 30/30 endpoints. Browser, Nu and ZIP checks were not rerun in this documentation audit.

#### November 29, 2026 — Phase 2 release documentation, extracted-ZIP verification, and final completion (`844b55a`–`9cad8d4`)

**Tool** Codex and Antigravity (Gemini), with headless Chromium and Node.js test/contract runners.

**Asked for** Complete Phase 2 release documentation and build verification on `pa3` (`d2a61d0`), verify the extracted `24127107-24127311-24127576_95.zip` submission archive, and mark all remaining status notes across the PA#3 documents as completed.

**Kept** Preserved all API contracts (`docs/api/`), mock routes (`mock/`), React source (`client/src/`), `client/dist/`, PA#2 root prototype files, and verbatim historical prompts in `brief.md`.

**Changed** Recorded the `d2a61d0` automated reruns and reflection section in `SELF_ASSESSMENT_REPORT.md` (`844b55a`), documented the extracted-ZIP smoke test results in `FRONTEND.md` and `SELF_ASSESSMENT_REPORT.md` (`9cad8d4`), and updated the remaining status notes in `FRONTEND.md`, `AI-LOG.md`, `checks/pa3/README.md`, and `docs/superpowers/plans/2026-11-25-pa3-team-plan.md` to reflect completed release verification.

**Rejected** Rejected modifying historical prompt blocks retroactively or including `node_modules/` or `.env` files in the submission archive.

**Verification** On the extracted `24127107-24127311-24127576_95.zip` package, verified clean `.git` history and bundled `client/dist/`, `0` `node_modules/` entries, `23/23` passing client tests, `3/3` passing mock scenarios, `49/49` passing contract examples across `30/30` endpoints (`0` FAIL lines), headless Chromium direct-route loads across all 20 documented URLs at `360`, `768`, and `1280` px with zero page-level horizontal overflow, and in-place C7 Retry recovery across all three entry points.

## PA#4

### December 1, 2026 — Phúc's scoped Express and React implementation

**Tool** Codex with PowerShell, Git, PostgreSQL 17, Node 22 and 24, and Playwright Chromium. [Actual prompt](brief.md#december-1-2026--local-implementation-and-review-handoff).

**Asked for** Implement Phúc's PA4 platform, C1–C3, auth and 401 recovery, record integration interfaces and evidence, and leave seven local commits for review. Use the agreed R3 behavior and application IDs at the integration boundary.

**Kept** The baseline mock, PA2 prototype, `apps/web`, `apps/api`, original checker and Trung/Trọng contracts. Git diff from `ff91dcd` verified their preservation. Original HTTP and client red assertions from `dd31c85` were preserved.

**Changed** `1ef75f0` set up Express, PostgreSQL migrations and the HTTP fixture harness. `d5dc566` recorded auth/campaign contracts and peer interfaces first. `dd31c85` captured the initial missing endpoints and unresolved active-session 401. `37cb1cd` added JWT, roles and the hashed demo accounts. `9beb433` added atomic draft/publication, demo progression and position references. `e6d2278` handled current-session expiry and refetched the server's campaign phase after publish.

**Corrections verified** The initial protected 401 regression returned `'active-token'` instead of `null`. Shared invalidation now clears the active session and signals React, while the retained late-401 test and a paused real response verify the new login survives. The inherited campaign editor inferred demo advancement after publish. It now refreshes state from Express, and a Chromium check with the feature disabled verifies that publish leaves the advance control unavailable. The first bootstrap test attempt hit sandbox `EACCES` before assertions. The red checkpoint was captured after retrying over verified local loopback. The npm test runner accepts a local `.env`, verified with a temporary file and with an exported database URL in separate runs.

**Validation** Original red HTTP run 2/10 passed and client 2/3 passed. Final HTTP 10/10, client 26/26, mock 3/3, Vite build and real Chromium passed. The unchanged checker gave 5/5 for Auth and 6/6 for Campaign on separate fresh standard profiles. Node 22 runtime verified twice-seed stability, restart without seed and the campaign row lock with a fixture confirmation. [Red evidence](checks/pa4/phuc/red.md) · [Review results and commands](checks/pa4/phuc/review.md).

**Rejected** Reporting fixture behavior as proof of the owner applications or scheduling services. No local PA4 owner implementation for Trung was available for peer review. Full aggregate checks, live CV and domain ownership, C4–C11, the constrained Linux image and the extracted PA4 ZIP await integration.

### December 2, 2026 — Seed reset and integrated review

**Tool** Codex, Git, PowerShell, Node 22.23.5, PostgreSQL 17.12, and Playwright Chromium.

**Asked for** Pull the current PA4, address Phúc's team feedback, review against the PA4 plan and prepare a clean-build review archive. [Actual prompt and attachment context](brief.md#december-2-2026--integrated-pa4-follow-up-on-phúc).

**Changed** Fast-forwarded local `Phúc` to `b776f81`. Red checkpoint `f9d6641` showed CLI seed skipped mutated rows. Green `6b19863` made CLI reset transactional, restored the standard and first-run profiles, and retired DB-registered PDFs only after commit. An injected seed write failure now preserves prior rows and PDF bytes and removes the new unreferenced file. Startup and the programmatic fixture helper keep their distinct persistence behavior. Updated the Express rules, shared API guidance, backend handoff and review tooling.

**Corrections verified** The previous verification compared salted password hashes across reseeds. The updated requirement is to recreate the same logical fixture state and authenticate against it, so the runtime snapshot compares fixture data while the retained auth tests check salted hashes. The first browser run failed because the old desktop runtime path had been removed in an update. The second used the current Playwright package and verified the full 401 suite.

**Validation** Windows Node 22.23.5 and PostgreSQL 17.12. Server 39/39, client 28/28, and Chromium 15/15. Seed reset and restart were checked separately. The unchanged original checker returned exit 1 with 38/50 in aggregate and recorded each resource independently. It exposed missing application-options, CV download, result/notification routes and standalone prerequisites. These results remain visible in the review ZIP. [Commands, evidence and owner handoff](checks/pa4/phuc/2026-12-02/review.md).

**Kept** Original HTTP and React assertions, PA2 prototype, PA3 mock, scaffold and original course checker. The package uses a portable Git configuration while keeping the checkout's actual tracked files, distribution build and Git history. The team's pending release and rubric scoring are recorded separately from the review copy.

**Rejected** Treating the December 2 review archive as a final scored PA#4 submission or masking the checker's exit 1 (`38/50`) while owner routes in resources 04 and 08 and per-file prerequisites in 05–08 were still absent.

### December 4, 2026 — Grader configuration and live BACKEND.md examples

**Tool** Codex, Git, PowerShell, Node 22.23.5, PostgreSQL 17.12, and Playwright Chromium.

**Asked for** Finish the configuration and backend documentation items in the supplied review image. [Actual prompt and attachment context](brief.md#december-4-2026--grader-configuration-and-nine-part-backendmd)

**Changed** On `Phúc` from `dbbec8f`, test checkpoint `4a1a254` reproduced the rejected short secret and wrong `.env` lookup. Fix `d176a18` accepts any nonblank supplied `JWT_SECRET` and reads `server/.env` relative to the server source. The original S2 assertions were kept. Its child environment prevents the test from taking a developer's local secret when the file exists. `BACKEND.md` now includes the five named rubric commands, migration 033 and all 13 independent R/S entries. Updated current upload, result and confirmed-interview status.

**Corrections verified** The first S5 replay expected a positive result for the plan's `../../index.js` sample. The real server returned `400 VALIDATION_ERROR` on `cv.name`. The recorded replay now checks that refusal and the separate successful `.pdf` basename control required by the current application contract. Kept the course checker and peer contract files intact.

**Validation** Both new configuration tests passed unchanged after the fix. A clean copy with an 18-character generated secret started from the repository root and returned three HTTP 200 controls. The actual missing secret startup exited 1 before listening. Clean suites passed 67/67 server, 28/28 client and 15/15 Chromium, with 12/12 independent BACKEND HTTP replays. The original aggregate checker passed 50/50 and touched 30/30 operations. Separate file replays still exposed state prerequisites in 05–08. [December 4 evidence](checks/pa4/phuc/2026-12-04/review.md)

**Rejected** Weakening the existing `.pdf` basename rule or modifying peer contract files to force the initial `../../index.js` S5 sample to return 201; kept the real 400 refusal and paired it with the approved `.pdf` basename control instead.

### PA4 — Trung — Application submission, CV boundaries and screening

**Tool** Codex Agent Plan and Agent Code with PowerShell and PostgreSQL 17.

**Changed** R3 contract `574b7d5` documented the duplicate response. Red checkpoint `96d7d57` exercised the real application flow. Implementation `20298f3` added submission, owner listing and persisted CVs. The three R3 HTTP cases then passed. Student A's duplicate returned A01 in Open and Closed, the first Events submission created A04, and a fresh Closed Events submission wrote nothing. See the [R3 HTTP specification](checks/pa4/r3-test-cases.md).

**Kept** The committed R3 assertions when adding the R2 boundary cases in `5f73535`. All five R2 tests passed on their first run against the existing implementation. They cover exact PDF size and motivation limits and rejection without writes. The server suite then passed 20/20.

**Changed** R4 test `47c7f8e` reached a missing PATCH route after successful login and seed setup. Implementation `6d2b26e` scoped the decision and note mutation to one application under the campaign lock. The comparison of A02's persisted row and sentinel note passed after editing A01. The server suite then passed 21/21. See the [R4 HTTP specification](checks/pa4/r4-test-case.md).

**Rejected** Counting the first green R2 regression run as a test-first implementation. The implementation was already present before those tests were added.

### PA4 — Trung — C7 screening reads and CSV

**Tool** Codex Agent Plan and Agent Code with PostgreSQL 17. [Actual implementation prompt](brief.md#c7-screening-read-endpoints-implementation).

**Changed** Test commit `e2c1105` reproduced three missing read endpoints. Implementation `eded03d` added the screening list, CSV export and authorized detail read. Rechecked request validation, filters, paging, campaign totals and note visibility before PR #35.

**Rejected** Assuming the first integrated suite failure was a C7 regression. The test database hit its 25-connection limit. The rerun with 100 connections passed all 37 server tests. The three focused C7 cases passed.

### PA4 — Trung — C5 persisted availability

**Tool** Codex Agent Plan and Agent Code with PostgreSQL 17. [Actual implementation prompt](brief.md#c5-application-options-implementation).

**Changed** Four HTTP cases in `4d78fc5` reproduced three missing options reads and a submission rejected for a window already in PostgreSQL. Fix `c431fce` made both reads and submission validation use the persisted catalog. The existing duplicate lookup and closed-window guards stayed ahead of new-submission validation.

**Validation** The applications tests passed 15/15. A separate default server-suite rerun passed 43/43 after an initial startup and reseed failure. Lead verified the two-file implementation scope before PR #37.

### PA4 — Trung — Authorized PDF downloads

**Tool** Codex Agent Plan and Agent Code with PostgreSQL 17. [Actual implementation prompt](brief.md#authorized-cv-downloads-implementation).

**Changed** Test commit `092ef40` exercised nine requests after successful authentication and verified interviewer assignment. Implementation `123faa6` checks ownership or a confirmed assignment before reading private storage. Lead verified the exact PDF bytes, normal and Unicode filenames, and authorized or refused access.

**Rejected** Accepting the initial attachment response as verified. The three positive cases rejected the unquoted filename form. Agent Code adjusted the response header and kept the test assertions. The final nine cases passed, and the combined application and download suite passed 25/25 before PR #38.

### PA4 — Trung — Results publication and Applicant notifications

**Tool** Codex Agent Plan and Agent Code, PowerShell, Git, PostgreSQL 17 and Node. [Actual implementation prompt](brief.md#c11-results-and-notifications-implementation).

**Asked for** Add the four C11 endpoints, keep decisions private until publication, and persist one result per application with one stable owner notification.

**Changed** The tests in `d43d3c7` failed at the missing routes after completing real confirmation and assessments. Implementation `03e7e50` persists the outcome and derives the notification from its publication timestamp. Applicant list and detail now show the confirmed interview and published outcome. The changes were merged in PR #39.

**Kept** All committed test assertions. Lead checked the test-file hash and reviewed the seven-file production diff before commit.

**Rejected** Treating the first full-suite run as passing. Its startup and reseed tests failed in that run. A separate rerun with unchanged tests passed 61/61. The eight focused C11 tests passed, including concurrent publication and serial retries. The prepared checker results and Chromium scope are recorded in the [C11 verification record](checks/pa4/c11-test-cases.md#dependencies-and-execution-record).

### PA4 — Trung — Public CV filename metadata

**Tool** Codex Agent Plan and Agent Code, PowerShell, Git, PostgreSQL 17 and Node. [Actual implementation prompt](brief.md#s5-cv-filename-metadata-implementation).

**Asked for** Use the public basename from a folder-qualified CV label and retain server-generated private storage keys.

**Changed** `1813650` added three HTTP cases. The plain label returned 201 and both folder-qualified labels returned 400 on `cv.name`. Fix `4a924b2` made all three return 201 with UUID storage and an exact PDF download. The changes were merged in PR #40.

**Kept** Prior upload validation and committed tests. The final applications/uploads run passed 29/29, and Agent Code's server suite passed 65/65.

**Rejected** A broader Unicode control-character rule introduced in the first diff. Lead asked for the existing control-character range to be restored and reviewed the final single-file diff.

### PA4 — Trung — Follow-up on submission and result validation

**Tool** Codex and Agent Code, PowerShell, Git, Node and isolated PostgreSQL 17. [Actual implementation prompt](brief.md#application-and-result-validation-follow-up).

**Asked for** Review the team's release checklist against the merged code and address the outstanding items owned by Trung.

**Changed** Contract commit `9dcbe3a` clarified position and result field validation, PDF filename metadata and standalone replay. Test commit `3f9bde1` appended the HTTP regressions. Implementation `c6c8f2c` corrected the three validation paths. PR #42 merged the three commits.

**Validation** On the pre-implementation runtime, `node --test --test-reporter=tap --test-concurrency=2 server/test/applications.test.mjs server/test/results.test.mjs server/test/uploads.test.mjs` reported 37 passes, 8 failures and exit 1. Six first-target assertions failed and two parent tests inherited their subtest failures. After implementation the same group passed 45/45 independently, and Agent Code's full server run passed 75/75. Lead checked the scope and the previously committed test and contract files before reviewing the implementation.

**Rejected** Duplicating state-changing setup in checker-recognized HTTP blocks for standalone replay. The unchanged checker would also replay those blocks in the aggregate run. Prepared standalone and aggregate runs are recorded separately.

**Final check** On `06a5c97`, Node 24.22.1 with PostgreSQL 17 passed all 48 focused HTTP tests, the eight independently seeded prepared resources and all 50 aggregate examples. Chromium completed C1–C11 through Express and verified persistence after restart without reseeding. The [review closeout](checks/pa4/trung-review-closeout.md) records the findings and the remaining shared S5 documentation update.

### PA4 — Trọng (24127311) — Interview setup, scheduling, confirmation lock & assessments (`C4`, `C8–C10`, `R5–R8`, `S1`, `S4`)

**Tool** Antigravity (Gemini), PowerShell, Git, Node.js `v24.21.0`, and PostgreSQL 17. [Actual prompts](brief.md#pa4--nguyễn-hải-trọng-24127311).

**Asked for** Plan Trọng's PA#4 slice (`C4`, `C8–C10`, `R5–R8`, `S1`/`S4`), apply Gate A contract deltas (`03-interview-setup.md`, `06-schedules.md`, `07-assessments.md`), write red-first HTTP tests (`interview-setup`, `scheduling`, `assessments`), implement migrations `030–032`, seed component, repositories/services/routes, run independent fresh-seed contract replays and twice-seed verification, and perform an independent read-only peer review of Phúc's PA#4 slice.

**Changed**
- Gate A (`491acdb`): updated `docs/api/{03-interview-setup,06-schedules,07-assessments}.md` with PA#4 standalone fresh-seed setup instructions, persisted demo clock behavior, confirmation/assessment error precedence, and explicit S4 note omission without changing request or response shapes.
- Step 3 (`b5534ef`): added `server/db/migrations/030-interview-setup.sql`, `031-schedules.sql`, `032-assessments.sql`, `server/db/demo-interview-setup.mjs`, `server/src/{repositories,services,routes}/{interview-setup,scheduling,assessments}.mjs`, and minimal wiring in `server/src/domains.mjs` (including `campaignHooks.afterPublish`, `invalidateScheduleDraft` into `createScreeningRouter`, and read helpers for Trung's C6/C11 integration).
- Gate B tests & evidence (`e2c4197`, merged in PR #34 `6c13311`): added `server/test/{interview-setup,scheduling,assessments}.test.mjs` and `checks/pa4/trong/{red.md,review.md,backend-contribution.md,contract-03-isolated.json,contract-06-isolated.json,contract-07-isolated.json,review-phuc.md}`.
- **Commit-order caveat (documented transparently):** Although the Gate B red test run was genuinely executed against `491acdb` before writing any production code and recorded in [red.md](checks/pa4/trong/red.md) (`npm.cmd --prefix server test` exit `1`: `21 pass / 13 fail`, all clean HTTP `404` assertions), `b5534ef` (implementation) was accidentally committed before staging and committing the untracked Gate B test files in `e2c4197`. The test assertions remained byte-for-byte unchanged from the red run.

**Corrections verified**
- **Single-client `pg@9` concurrent query warning:** The first passing run emitted `DeprecationWarning: Calling client.query() when the client is already executing a query is deprecated and will be removed in pg@9.0` because `readSetupAndCatalog` (`repositories/interview-setup.mjs`) and `getSchedule` (`services/scheduling.mjs`) used `Promise.all` on a single `pg.PoolClient` inside `withCampaignTransaction`. Refactored those reads to sequential `await` calls, eliminating all warnings while preserving `34/34` passing tests.

**Validation**
- On `b5534ef` (2026-12-02, Windows Node `v24.21.0`, local PostgreSQL 17): `npm.cmd --prefix server test` exited `0` (`34 pass / 0 fail / 0 skipped`, `7.88 s`), including two concurrent `Promise.all` `campaign_state FOR UPDATE` confirmation race subtests and recursive `A01` internal note absence checks.
- Twice-seed idempotency passed on a fresh schema (`5` users/hashes, `3` applications, `2` rooms, `2` interviewers, `demo_now = 2026-10-16T10:00:00+07:00`).
- Isolated fresh-seed `tools/contract-check.mjs --only` replays passed: `03-interview-setup.md` (`2/2` incl. `--strict-values`), `06-schedules.md` (`10/10` + verified `200 text/csv; charset=utf-8` export without `A01` note), and `07-assessments.md` (`5/5`).
- Read-only peer review of Phúc's slice ([review-phuc.md](checks/pa4/trong/review-phuc.md)): approved with `0` blocking defects (`10/10` focused server tests, `3/3` client session `401` tests, `git diff dd31c85..HEAD` empty on Phúc's original red tests, `hasInstallScript: []` across all 93 locked packages).

**Rejected** Weakening any committed test assertion, adding an undocumented reset route, or claiming Chromium browser 401 checks were re-run locally when only Phúc's committed `checks/pa4/phuc/browser.json` was inspected.

### PA4 — Trọng (24127311) — December 5, 2026 — Executable standalone setup blocks, `assignmentErrors` fix, and rules/evidence updates

**Tool** Antigravity (Gemini), PowerShell, Git, Node.js `v24.21.0`. [Actual prompts](brief.md#december-5-2026--commit-1-executable-standalone-setup-blocks-in-06-and-07).

**Asked for** Execute four bounded follow-up commits after merging `pa4` (`776f7f0`): (1) convert the `text` setup blocks in `docs/api/06-schedules.md` and `docs/api/07-assessments.md` into executable `http` pairs (`e590a9b`), (2) add a red HTTP test requiring all three field errors on empty `PUT /api/schedule/assignments/A01` (`14be974`), (3) remove the early `return fields;` in `assignmentErrors` (`d9c5eb8`), and (4) add the explicit **Server Never List** to `AGENTS.md`, convert `checks/pa4/trong/backend-contribution.md` to concrete executable `http` checks, and update `AI-LOG.md` and `brief.md`.

**Changed**
- `e590a9b`: replaced non-executable `text` setup blocks in `docs/api/06-schedules.md` (3 executable `PATCH /api/screening/A01..A03` pairs) and `docs/api/07-assessments.md` (8 executable screening + scheduling + advance + confirm pairs) with dated `## Changes` entries. Static validation confirmed `13` paired `http` blocks and valid JSON bodies in each file.
- `14be974`: added `R6 empty assignment payload returns all required field errors` to `server/test/scheduling.test.mjs` asserting `400 VALIDATION_ERROR` with `["interviewerId", "roomId", "startsAt"]` and zero DB mutation (`node --check` exit `0`).
- `d9c5eb8`: updated `assignmentErrors` in `server/src/services/scheduling.mjs` to remove the early `return fields;` when `startsAt` is missing/invalid, gating only `endsAt` and `availableFor` window checks on `validStart` so `interviewerId` and `roomId` are always validated together (`node --check` exit `0`; `git diff -- server/test docs/api` empty).
- `e2e6c03`: added `### Server Never List` (all 4 PA#4 rubric p.10 prohibitions) to `AGENTS.md`, rewrote `checks/pa4/trong/backend-contribution.md` with concrete executable fresh-seed `http` request/response pairs for `R5–R8`, appended Trọng's PA#4 log to `AI-LOG.md`, and appended Trọng's ordered PA#4 prompts to `brief.md`.

**Corrections verified & Validation limits**
- **Local PostgreSQL service stopped (`NOT RUN` for live Dec 5 replays):** During verification of `e590a9b`, `14be974`, and `d9c5eb8`, the local Windows service `postgresql-x64-18` was `Stopped` (`StartType: Manual`), causing `ECONNREFUSED 127.0.0.1:5432` and requiring Administrator elevation to start. Consequently, the live `npm --prefix server test` red/green executions and the isolated `06-schedules.md` / `07-assessments.md` contract-check reruns for these three commits are **NOT RUN** on this machine yet and must be executed once `postgresql-x64-18` is started.

**Rejected** Fabricating a passing test count or regenerating `contract-06-isolated.json` / `contract-07-isolated.json` without a live PostgreSQL/Express run.

### PA4 — Trọng (24127311) — December 5, 2026 — Stage 2 integrated verification, Chromium C1–C11 walkthrough & PA#4 self-assessment (`e2e6c03`)

**Tool** Antigravity (Gemini), PowerShell, Node.js `v24.21.0`, PostgreSQL `18.4`, headless Google Chrome `158.0.8127.108` (CDP, external requests blocked). [Actual prompt](brief.md#december-5-2026--stage-2-integrated-verification-browser-walkthrough--pa4-release-documentation).

**Asked for** Run full integrated verification on `e2e6c03` after starting local PostgreSQL (`npm --prefix server test`, twice-seed idempotency, isolated `01`–`08` and aggregate `tools/contract-check.mjs` replays), execute the built `client/dist/` vs. real Express C1–C11 browser walkthrough with restart-without-seed persistence and `360/768/1280px` checks, capture `screenshots/pa4/`, write `checks/pa4/release/browser-walkthrough.md`, verify `BACKEND.md`, rewrite `SELF_ASSESSMENT_REPORT.md` for all 10 PA#4 rubric criteria, and prepare a pre-review handoff summary for Trung.

**Changed**
- Verified and recorded Phase 1 automated outputs (`checks/pa4/release/contract-01..08-isolated.json`, `checks/pa4/release/contract-aggregate.json`, synced `checks/pa4/trong/contract-06-isolated.json` & `contract-07-isolated.json`, with runtime JWT values redacted in `01-auth` notes).
- Executed full default-seed C1–C11 Chrome walkthrough + Express restart-without-seed persistence + 12 responsive checks (`360/768/1280px`), saving [browser-walkthrough.md](checks/pa4/release/browser-walkthrough.md), [browser-walkthrough.json](checks/pa4/release/browser-walkthrough.json), and 9 screenshots under `screenshots/pa4/`.
- Added the new `R6 empty assignment payload returns all required field errors` test reference to `BACKEND.md` (preserving all of Phúc's and Trung's sections).
- Rewrote `SELF_ASSESSMENT_REPORT.md` for all 10 PA#4 criteria (`98/100` proposed, deducting 1 pt for the `07-assessments.md` isolated-vs-aggregate conflict and 1 pt for the `b5534ef`/`e2c4197` commit-order caveat) and appended this entry and prompt to `AI-LOG.md` and `brief.md`.

**Validation**
- `npm.cmd --prefix server test`: **PASS** (`76/76`, `0` fail, `0` skipped, `15.01 s`, including `R6 empty assignment payload returns all required field errors` from `14be974`/`d9c5eb8`).
- `npm.cmd --prefix client test`: **PASS** (`28/28`, `0` fail, `0` skipped); `npm.cmd --prefix client run build`: **PASS** (`92` modules, `1.10 s`).
- Twice-seed idempotency (`npm --prefix server run seed` ×2): **PASS** (`5` users, `A01–A03`, `A01` note, `2026-10-16` clock, `next_number=4`).
- Isolated `tools/contract-check.mjs --only` (`01`–`08`): **8/8 PASS** (`0` FAIL; `06` 13/13 direct, `07` 13/13 direct). Aggregate run: `53/61` (`8` FAIL exclusively on `07-assessments.md`'s 8 executable setup blocks hitting `409 SCHEDULE_LOCKED` after `06` confirmed; `30/30` endpoints covered).
- Headless Chrome `158.0.8127.108` C1–C11 walkthrough + restart-without-seed persistence: **PASS** (`0` uncaught errors, `0` external requests, `0` horizontal overflows across `12` viewport checks; `A04` uploaded PDF `200 application/pdf` `600` bytes `%PDF-` persisted after restart without seed).

**Rejected** Weakening `409 SCHEDULE_LOCKED` to force the aggregate checker green over `07-assessments.md`'s standalone setup blocks, or claiming unexecuted checks (Linux Node 22-slim container, full Nu rerun, final extracted ZIP rehearsal) as complete.

### 2026-12-05 — Phúc — Local formatter, ESLint and test gates

**Tool** Codex, Git, PowerShell, Node 22.23.5, npm 11.19.0 and PostgreSQL 17.12. [Actual prompt](brief.md#december-5-2026--phúcs-local-formatter-lint-and-test-gates).

**Asked for** Focused local commits for the formatter, ESLint, and combined test gates with every-push CI wiring, separate red/green evidence branches, and local gate verification before PA#4 integration. Publication and final-tag decisions were reserved for the user.

**Changed** Added pinned Prettier and ESLint with a separate format-only baseline commit. The combined test runner requires an explicit dedicated database and reports each suite’s exit. The Actions workflow uses the same three commands in independent jobs. A local GitHub workflow-parser check reproduced an invalid job-context expression from the initial CI revision. Commit `32af11e` moves the expression to step scope. The demonstration branches were replayed on that revision and verified again.

**Kept** The format-only commit preserved the prior AI-LOG bytes. The lint commit preserved the control-character validation expressions, the existing test assertions and the endpoint behavior.

**Validation** All three gates passed on `Phúc` after the evidence branches. The test gate ran 28 client, 3 mock and 75 PA4 HTTP/server tests with zero failures. Each deliberate probe exited 1 on its own gate and its correction exited 0. An earlier sandbox-only HTTP attempt hit a loopback permission error. The authorized local rerun against the dedicated PostgreSQL 17 instance passed. [Commands and captured output](checks/pa5/phuc/local-gates.txt).

**Rejected** Mixing bulk formatting changes into functional commits, keeping an invalid job-context workflow expression, or altering existing PA#4 test assertions to satisfy lint/formatting rules.

### 2026-12-05 — Phúc — Backend review follow-up

**Tool** Codex, Git, PowerShell, Node 22.23.5 and PostgreSQL 17.12. [Actual request](brief.md#phúcs-backend-review-follow-up).

**Changed** Restored `server/test/auth.test.mjs` to the original Git blob from `dd31c85`. Added a file-specific Prettier exemption to preserve those bytes. Regression commit `cfe8999` reproduced configuration leaking into an isolated working directory, and `1b0729a` fixed it. Updated the S5 replay and backend handoff to match PR #42, redacted the S3 token with `…`, and recorded the HTTP prerequisites for the independent examples.

**Validation** The restored S2 test failed before the fix and passed after it in a disposable checkout with a fictional `server/.env`. The original S5 replay failed at `POST /api/applications` with 201 against the stale expectation of 400. The updated runner passed 12/12 with independent standard seeds. An additional run replayed 56 exchanges directly from the eight updated HTTP sections. Formatter, lint and all 106 client, mock and server tests passed. [Commands and results](checks/pa4/phuc/2026-12-05-review/verification.md).

### 2026-12-05 — Phúc — PA4 merge conflict resolution

**Tool** Codex, Git, PowerShell, Node 22.23.5 and PostgreSQL 17.12. [Actual request](brief.md#phúcs-pa4-merge-conflict-resolution).

**Changed** Merged the PA4 base of PR #49 into local `Phúc`. Preserved the appended log and prompt entries from both branches. Kept the PA4 fixes for normalized PDF media type and complete schedule assignment validation, along with their existing assertions. Kept Phúc’s earlier startup fix, the original auth test blob, and the standalone backend examples.

**Validation** Formatter and lint passed. The isolated combined test gate passed 28 client, 3 mock and 77 server tests. The independent standard-seed backend replay passed 12/12. [Merge commands and results](checks/pa4/phuc/merge-pa4-review.md).

### 2026-12-05 — Trung — S5 CV media type normalization (PR #48)

**Date** 2026-12-05

**Tool** Codex, Git, PowerShell, Node, and isolated PostgreSQL 17. [Actual prompt](brief.md#december-5-2026--s5-cv-media-type-normalization-pr-48).

**Request** Clarify `docs/api/04-applications.md` and update CV submission validation so genuine PDFs uploaded with a missing or generic declared `cv.mediaType` (such as `application/octet-stream`) are validated by actual `%PDF-` bytes and size limit and normalized to `application/pdf` in storage, responses, and downloads.

**Changed** Contract commit `65d64ac` updated `docs/api/04-applications.md` to treat `cv.mediaType` as optional metadata normalized to `application/pdf`. Red test commit `283df57` added `S5 accepts genuine PDF bytes with a generic declared media type` to `server/test/applications.test.mjs`. Fix commit `57807f0` removed the rigid declared-type rejection in `server/src/services/application-submission.mjs` and persisted `mediaType: "application/pdf"` for accepted PDFs (merged in PR #48 `8fd37b4`; verified in PR #49's `77/77` server suite run in [merge-pa4-review.md](checks/pa4/phuc/merge-pa4-review.md)).

**Rejected** Skipping `%PDF-` magic-byte or 5 MiB size validation based on declared `cv.mediaType`, or persisting untrusted client-declared media types in `application_cvs`.

### 2026-12-05 — Trung — Standalone fresh-seed contract replay for screening and results (PR #50)

**Date** 2026-12-05

**Tool** Codex, Git, PowerShell, Node 24.22.3, and isolated PostgreSQL 17. [Provenance note](brief.md#december-5-2026--standalone-contract-replay-for-screening-and-results-pr-50).

**Request** Make `docs/api/05-screening.md` and `docs/api/08-results.md` replay directly via `tools/contract-check.mjs --only` on a fresh standard seed without external preparation scripts, and record the observed isolated and aggregate replay results.

**Changed** Commit `b806cab` (merged in PR #50 `7a7e5bd`) added executable HTTP setup blocks to `docs/api/05-screening.md` and `docs/api/08-results.md` and recorded full replay evidence in [trung-standalone-contract-replay.md](checks/pa4/trung-standalone-contract-replay.md). All 8/8 isolated fresh-seed runs exited 0 totaling 73/73 passed (`01` 5/5, `02` 6/6, `03` 2/2, `04` 6/6, `05` 7/7, `06` 13/13, `07` 13/13, `08` 21/21). The single-seed aggregate run exited 1 with 53/73 passed (`30/30` endpoints covered), failing only on standalone setup blocks in `05`, `07`, and `08` encountering already-created or locked state from earlier files.

**Rejected** Modifying `tools/contract-check.mjs`, weakening `409` duplicate or `409 SCHEDULE_LOCKED` server guards, or citing an earlier Node 25.1.0 run that crashed on libuv shutdown instead of the clean Node 24.22.3 rerun.

## PA#5

### 2026-12-05 — PA5 — Phúc — Local formatter, ESLint and test gates

**Tool** Codex, Git, PowerShell, Node 22.23.5, npm 11.19.0 and PostgreSQL 17.12. [Actual prompt](brief.md#pa5--phúcs-local-gates-and-handoff).

**Asked for** Focused local commits for the three PA5 gates and every-push CI, separate red/green evidence branches, and a verified HARNESS contribution for Trọng. Publication and final-tag decisions are reserved for the user.

**Changed** Added pinned Prettier and ESLint with a separate format-only baseline commit. The combined test runner requires an explicit dedicated database and reports each suite’s exit. The Actions workflow uses the same three commands in independent jobs. A local GitHub workflow-parser check reproduced an invalid job-context expression from the initial CI revision. Commit `32af11e` moves the expression to step scope. The demonstration branches were replayed on that revision and verified again.

**Kept** The format-only commit preserved the prior AI-LOG bytes. The lint commit preserved the control-character validation expressions, the existing test assertions and the endpoint behavior.

**Validation** All three gates passed on `Phúc` after the evidence branches. The test gate ran 28 client, 3 mock and 75 PA4 HTTP/server tests with zero failures. Each deliberate probe exited 1 on its own gate and its correction exited 0. An earlier sandbox-only HTTP attempt hit a loopback permission error. The authorized local rerun against the dedicated PostgreSQL 17 instance passed. [Commands and captured output](checks/pa5/phuc/local-gates.txt).

**Pending** New GitHub Actions runs, their screenshot and fresh final-tag verification. The [HARNESS handoff](checks/pa5/phuc/HARNESS-handoff.md) contains the run instructions and exact publication commands for review.

### 2026-12-06 — PA5 — Phúc — Published gate evidence and release rehearsal

**Tool** Codex, Git, GitHub Actions, Chrome, PowerShell, Node 22.23.5 and dedicated PostgreSQL 17.12. [Actual request](brief.md#pa5--phúcs-ci-evidence-closeout).

**Changed** Published the three deliberate probe branches and read each failed job log before pushing its green correction. Formatter run #40, ESLint run #41 and Tests run #42 each exited 1 on their intended checks. The other three jobs passed for each red run. Corrections #43–45 each passed all four jobs. Captured GitHub's Actions page after all six runs completed and updated the corresponding HARNESS rows. [Runs, SHAs and job logs](checks/pa5/phuc/ci-runs.md).

**Kept** Local `pa5` fast-forwarded to Trọng's integrated `fe912ce`. The original PA5 log and prompt from `5a98267` had been dropped from the integrated files and were restored by appending them. The PA4 file prefixes were verified. `HARNESS.md` remains outside the formatter's scope for this release.

**Validation** From a separate clean copy of `fe912ce`, all three installs and all gates exited 0. Tests passed 28/28 client, 3/3 mock and 77/77 PA4 server. [Fresh-copy rehearsal](checks/pa5/phuc/final-copy-rehearsal.txt).

**Pending** The approved `final` tag and its fresh-copy transcript. Publishing local `pa5` is reserved for the user.

### December 4, 2026 — PA5 — Trung — Incident and AI log provenance review

**Tool** Codex, PowerShell, Git, .NET ZIP inspection and the existing Agent Code execution record.

**Asked for** Check Trung's remaining PA5 work and continue on branch `Trung` locally without pushing.

**Kept** All earlier AI log bytes and the original C7 Retry evidence.

**Changed** Added the [PA5 evidence packet](checks/pa5/trung-dossier-evidence.md) for the PA2 Nu warnings, PA3 C7 Retry defect and PA4 attachment header mismatch. Verified the PA4 test's original failing output and fix linkage. Compared both local PA3 ZIPs with their packed Git revisions and the current log, and recorded the Phase 2 wording difference.

**Rejected** Counting the planned missing-route TDD run as an assistant mistake, treating C7's reproduction as its original detection, or claiming a local ZIP matches Classroom without submission evidence.

### 2026-12-05 — PA5 — Trọng (24127311) — Rules timeline audit, secret-history scan, and initial `HARNESS.md` assembly (`cf8cbf4`)

**Tool** Antigravity (Gemini), PowerShell, and Git (`git log --follow -p -- AGENTS.md`, `git log --all`).

**Asked for** Execute PA#5 Part 1 for Nguyễn Hải Trọng (`24127311`): audit every `AGENTS.md` commit from creation to `HEAD`, scan tracked files and full Git history for real-service secrets without printing secret values, audit `AI-LOG.md` for `Tool: none` / `Rejected` entries, and assemble root `HARNESS.md` with all seven required rubric headings while leaving `AI-LOG.md`, `SELF_ASSESSMENT_REPORT.md`, and `.github/workflows/` untouched.

**Kept** Preserved all historical `AI-LOG.md` lines (`1–733`), PA#4 `SELF_ASSESSMENT_REPORT.md`, `AGENTS.md`, `.github/workflows/ci.yml`, and teammates' files unchanged.

**Changed** Audited all 7 `AGENTS.md` commits (`50a0918`, `4c74f54`, `04dc61c`, `08fe201`, `9f6d315`, `5a0af97`, `e2e6c03`), verified 4 chronological rule-to-incident/log links without false causation, ran a read-only working-tree and full `git log --all` real-service secret scan (0 hits; only `.env.example`, `apps/api/.env.example`, and `server/.env.example` ever tracked), audited `eslint-disable` (4 justified `no-control-regex` directives) and skipped tests (`0`), and created root `HARNESS.md` (`cf8cbf4`).

**Rejected** Fabricating a `Tool: none` entry before one was genuinely recorded, claiming unpushed local probe SHAs were already in `origin`, or editing `AI-LOG.md` or `SELF_ASSESSMENT_REPORT.md` prior to PA#4 archive closeout.

### 2026-12-06 — PA5 — Trọng (24127311) — Independent peer review of Phúc's PA#5 gates and CI (`a46d1da`)

**Tool** Antigravity (Gemini), PowerShell, Git, Node.js `v24.21.0`, and npm `11.19.0`.

**Asked for** Perform an independent read-only peer review of Phúc (`24127107`)'s PA#5 gate engineering and GitHub Actions setup on `Trọng` (`fe912ce`) and record PASS/FAIL/GAP findings in `checks/pa5/trong/review-phuc-gates.md`.

**Kept** Preserved all config, workflow, source, test, and `AI-LOG.md` files unchanged (`git diff --stat` empty).

**Changed** Audited `package.json`, `.prettierrc.json`, `.prettierignore`, `eslint.config.mjs`, `scripts/test-all.mjs`, `.github/workflows/ci.yml`, and commits `e373cbb`–`5a98267` and `cfe8999`. Verified exact local/CI command parity on every push, `AI-LOG.md` Prettier exclusion (`npx prettier --file-info` `ignored: true`; blob `442d1f56d78cbabdc8d8a3d23f27ce156a97d454` unchanged across `26aecac`), zero hidden gate weakening, `npm ci --ignore-scripts` (exit `0`), non-writing `npm run format:check` (exit `0`), `npm run lint` (exit `0`), `npm run test:all` missing-`TEST_DATABASE_URL` guard (exit `1`), `client` (`28/28`, exit `0`), and `mock` (`3/3`, exit `0`). Flagged the two blocking publication gaps before merge (unpushed CI probe runs and missing `checks/ci-runs.png`) and recorded local PostgreSQL service stopped (`NOT RUN`) in [review-phuc-gates.md](checks/pa5/trong/review-phuc-gates.md) (`a46d1da`).

**Rejected** Claiming the PostgreSQL server test suite ran locally while `postgresql-x64-18` was stopped or approving CI evidence before live Actions runs and `checks/ci-runs.png` were merged.

### 2026-12-06 — PA5 — Trung (24127576) — C5 evidence and PA4 archive verification (`3b3eb8b`, integrated from evidence packet)

**Tool** Codex, Git, Google Drive and Python `zipfile`/`hashlib`.

**Asked for** Review the PA5 closeout feedback, verify the newly uploaded PA4 ZIP and complete Trung's evidence packet.

**Kept** The committed C5 HTTP regression (`4d78fc5`) and the earlier PA2–PA4 log entries.

**Changed** Documented the C5 persisted-availability regression from `4d78fc5` to `c431fce` (`I-04`), its unchanged test, and the observed December 5 red/green reruns. Verified that the PA4 Drive ZIP (`24127107-24127311-24127576_98.zip`, SHA-256 `a8eb9b9de8bc5928d4fb6b19ed3acfe19bcd8cae01855ec3d156fafb951a4028`, packed at `95917fd`) matches the local archive and contains the exact PA2 (`38,212` bytes) and PA3 (`80,262` bytes) Drive log prefixes. [Evidence packet](checks/pa5/trung-dossier-evidence.md#pa4-drive-zip-verification--2026-12-06). *PA#4 archive provenance note:* Commit `95917fd` on `origin/pa4` appended one final PA#4 documentation entry (`2026-12-06 — Trung — PA4 documentation alignment and client build`) after `pa5` had branched from `f437e82`; that entry is preserved in Git at `95917fd` and recorded here append-only without altering any existing bytes of `AI-LOG.md`.

**Rejected** Treating the older `f437e82` log as the full PA4 archive or using the Drive upload alone as confirmation of Classroom submission.

### 2026-12-06 — PA5 — Trọng (24127311) — Human-only Git integration, PR merges, and release governance

**Tool** none

**Asked for** Human-only execution of irreversible repository history and release actions across PA#3–PA#5 without delegating Git write operations, PR merges, tag creation, or archive submission to an AI assistant.

**Kept** Strict human control over all staging, commit boundaries, pull-request merges (`a3f439f` PR #21, `776f7f0` PR #44, `bfb7d0c` PR #45, `97debff` PR #51, `fe912ce` PR #52, `791c73f` merge `origin/pa5`), branch pushes (`cf8cbf4`, `a46d1da`), immutable `final` tagging, and Classroom submission ZIP packaging.

**Changed** Reviewed every assistant-generated diff locally via `git status` and `git diff` before staging, committed under `24127311@student.hcmus.edu.vn`, resolved branch syncs/PR merges manually on GitHub and local PowerShell, and reserved `git tag final` and final ZIP verification exclusively for human execution.

**Rejected** Allowing any AI assistant to run `git commit`, `git push`, `git merge`, `git tag final`, or package/upload submission archives autonomously.

### 2026-12-06 — PA5 — Trọng (24127311) — Final PA#5 dossier consolidation and self-assessment

**Tool** Antigravity (Gemini), PowerShell, Git, Node.js `v24.21.0`, and npm `11.19.0`.

**Asked for** Finalize root `HARNESS.md` (closing all `[PENDING]` slots from Phúc's PR #53/#55 and Trung's PR #54), append post-merge closure to `checks/pa5/trong/review-phuc-gates.md`, append `## PA#5` entries to `AI-LOG.md` preserving the exact pre-edit byte prefix (`116,951` bytes, SHA-256 `5AB2B9A4AC7FEBFB57E61FB955C663630A223B9BBEFFB7D0B41968DD2606AFCC`), rewrite `SELF_ASSESSMENT_REPORT.md` for all 6 PA#5 rubric criteria, and run pre-tag gate checks and link/SHA verification while leaving Git commit, `final` tagging, and ZIP packaging to human execution.

**Kept** Preserved `server/`, `client/`, `docs/api/`, `mock/`, `.github/workflows/`, `AGENTS.md`, `BACKEND.md`, teammates' evidence files, and all `116,951` existing bytes of `AI-LOG.md` untouched.

**Changed** Finalized all 7 sections of `HARNESS.md` (integrating CI runs `#40`–`#45`, `checks/ci-runs.png`, `I-01`–`I-04`, Phúc's peer review of Trung, and the `Tool: none` human-gate record), added `## Post-Merge Verification` to `checks/pa5/trong/review-phuc-gates.md` resolving both blocking CI items and recording the decision to keep `HARNESS.md` outside `format:check`, appended `## PA#5` entries to `AI-LOG.md`, and wrote the calibrated 6-row PA#5 `SELF_ASSESSMENT_REPORT.md` (`90 / 100`).

**Rejected** Rewriting historical `AI-LOG.md` lines to insert `95917fd` mid-file, overclaiming full `100 / 100` where real deductions exist (e.g., mixed harness commits and deliberate vs organic CI failures), or executing `git commit`/`git tag final` automatically.

### 2026-12-06 — PA5 — Trung (24127576) — Final PA5 harness polish, root `.env.example`, and 91/100 self-assessment

**Tool** Antigravity (Gemini), PowerShell, Git, Node.js, and npm.

**Asked for** Finalize the remaining PA5 polish items on `pa5` (starting from `origin/pa5` `25e8c18`) while keeping `server/`, `client/src/`, `mock/`, `docs/api/`, `tools/`, and all tests untouched, without pushing or creating `git tag final`.

**Kept** Preserved `AI-LOG.md` lines 1–733 byte-for-byte identical to `f437e82`, `server/.env.example`, and all application source and test files.

**Changed** Anchored the three green CI probe commits (`96f4be3`, `f979b65`, `a277fc6`) under `refs/evidence/` so all six probe SHAs resolve offline; tightened `AGENTS.md` in a dedicated commit (`a841a37`, 610 words) mirroring `npm run format:check`, `npm run lint`, and `npm run test:all` verbatim from `HARNESS.md` plus explicit migrations-only and no-real-student-data Never List rules; updated root `.env.example` to list all required variables without values; synced the two `origin/pa4` (`95917fd`) doc fixes into `BACKEND.md` and `checks/pa4/trung-review-closeout.md`; aligned the `## PA#5` heading at line 735 of `AI-LOG.md`; updated `HARNESS.md` (§4 8-commit timeline and §6 line citations) and `SELF_ASSESSMENT_REPORT.md` (`91 / 100`); and verified `format:check`, `lint`, `git diff --check`, and `client` production build.

**Rejected** Pushing to `origin`, merging to `main`, creating `git tag final`, or altering any `AI-LOG.md` bytes in lines 1–733.

### 2026-12-06 — PA5 — Trung (24127576) — Final cross-document consistency alignment

**Tool** Antigravity (Gemini), PowerShell, Git, Node.js, and npm.

**Asked for** Align remaining cross-document references on `pa5` (`README.md`, `FRONTEND.md` PA#3 anchor, `HARNESS.md`, `SELF_ASSESSMENT_REPORT.md`, `brief.md`) and clean up the merged `codex/pa5-trung-dossier` branch while keeping `server/`, `client/src/`, `mock/`, `docs/api/`, `tools/`, and all tests untouched.

**Kept** Preserved `AI-LOG.md` lines 1–733 byte-for-byte unchanged, all `refs/evidence/pa5-*` anchors, and the `91 / 100` score.

**Changed** Replaced the stale November 6 `README.md` scaffold text with an accurate PA#2–PA#5 Final Build overview; updated `FRONTEND.md` line 102 to link `[PA#3 verification summary](checks/pa3/README.md)` (noting `6c27314:SELF_ASSESSMENT_REPORT.md`); updated `HARNESS.md` (`AGENTS.md (Never List)` and `.git/refs/evidence/` note) and `SELF_ASSESSMENT_REPORT.md` (Criterion 2 `.git/refs/evidence/` note); and appended `## PA5 — Hoàng Quang Trung (24127576)` to `brief.md`.

**Rejected** Modifying any code/test directories, rewriting `AI-LOG.md` lines 1–733, or pushing / creating `git tag final`.

### 2026-12-07 — PA5 — Trung (24127576) — Fresh-copy `checks/gates-final.txt` verification on PostgreSQL 17

**Tool** Antigravity (Gemini), PowerShell, Git, Node.js `v25.1.0`, npm `11.6.2`, and disposable PostgreSQL `17.12`.

**Asked for** Execute the `HARNESS.md §3` fresh-copy install and gate commands against a disposable PostgreSQL 17 `clubflow_pa5_test` database, save the unmodified transcript to `checks/gates-final.txt`, update the references in `HARNESS.md`, `SELF_ASSESSMENT_REPORT.md`, and `brief.md`, and re-verify the committed tree while reserving `git tag final`, `git push`, and ZIP packaging for human execution.

**Kept** Preserved `AI-LOG.md` lines 1–733 byte-for-byte unchanged, `server/`, `client/src/`, `mock/`, `docs/api/`, `tools/`, `AGENTS.md`, `.env.example`, and all `refs/evidence/pa5-*` anchors.

**Changed** Exported a clean `git archive` copy to a temporary directory, ran all three `npm ci --ignore-scripts` installs and all three gates (`npm run format:check`, `npm run lint`, `npm run test:all`: `28/28` client, `3/3` mock, `77/77` PA#4 server, `0` skipped, all exit `0`), wrote the unmodified transcript to [checks/gates-final.txt](checks/gates-final.txt), linked it in `HARNESS.md` and `SELF_ASSESSMENT_REPORT.md`, and appended the prompt to `brief.md`.

**Rejected** Running `git tag final`, `git push`, or `git merge`, or writing real local database credentials into `checks/gates-final.txt`.
