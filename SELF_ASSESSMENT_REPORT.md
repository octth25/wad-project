# Self-Assessment Report — PA#2: ClubFlow Responsive Prototype

**Course:** CSC13008 — Web Application Development  
**Project:** ClubFlow — SAB Recruitment 2026  
**Team members:** 24127107 — Lê Đức Phúc; 24127311 — Nguyễn Hải Trọng; 24127576 — Hoàng Quang Trung  
**Assessment target:** branch `pa2`, based on commit `5020fb1` and the responsive follow-up described below. Apply the follow-up to `pa2` before treating this score as the final assessment.

## Total self-assessed score: **91 / 100**

This is the team's evidence-based **self-assessment**, not a confirmed instructor grade. It uses the seven PA#2 criteria and point maxima from the supplied rubric. The scores below assess the `pa2` work after applying the responsive follow-up and account for remaining issues.

## 1. Rubric assessment

| Criterion | Maximum | Claimed | Evidence and rationale |
|---|---:|---:|---|
| **1. Three linked screens** | 20 | **18** | Root-level `index.html`, `review.html`, and `schedule.html` implement the Create Campaign → Application Review → Interview Scheduling flow. Relative navigation links point to existing local files. Campaign dates now show October 15–30, 2026 and **15 days duration**. Deduction: Review contains **3 shortlisted applications** (`CF26-*`), whereas Scheduling presents **8 shortlisted applications** (`APP-*`) from a different fictional dataset; the records are not reconciled. |
| **2. Responsive layout** | 25 | **23** | All nine page/viewport combinations are documented at 360/768/1280 CSS px. A follow-up JavaScript-disabled Chromium run on the current working tree measured all nine combinations: no page-level horizontal overflow, no elements outside the table scroller, no standalone button/link below 44px, and no unlabeled controls. The Schedule select that previously clipped now shows the concise selected value `3 panelists — all departments`; the full names remain visible in its helper text. All three Schedule screenshots were recaptured at device scale factor 1 after that fix. I reserve one point because not every screenshot was manually inspected for every control value.
| **3. Semantic, valid HTML** | 20 | **19** | All three pages contain a single `<h1>`, named sections/navigation landmarks and labeled controls. `index.html` now uses `role="group"` with named action/step groups, and its malformed `.stepper` closing tag was corrected by the November 9 Campaign fix. The repository includes `checks/validator-index.png`, `checks/validator-review.png`, and `checks/validator-schedule.png`, each displaying the Nu HTML Checker result **“No errors or warnings to show.”** Deduction: the live W3C upload was not repeated after the panelist-label change, and comprehensive keyboard/screen-reader validation is not included. |
| **4. Design system and visual consistency** | 10 | **8** | The shared `styles.css` contains reusable tokens, responsive breakpoints, page-specific rules and component styles for all three pages. Screen-specific styles reduce cross-page collisions; no `!important` is present in the stylesheet. Deduction: multiple content elements are rendered at 12–14px despite a 16px body baseline; spacing and token usage are not fully uniform across three independently developed screens. Full contrast and text-clipping audits are not documented. |
| **5. Brief and rules file** | 10 | **9** | Root-level `brief.md` records detailed ordered prompts for the three pages; root `AGENTS.md` documents the static HTML/CSS implementation, responsiveness, accessibility and project constraints. Both files are present at the repository root. Deduction: the repository alone cannot independently prove that every item in `brief.md` was pasted verbatim into the AI assistant in the order shown. |
| **6. AI usage log** | 10 | **9** | Root-level `AI-LOG.md` records multiple dated tasks, named tools, requested work, accepted suggestions, changes and rejected approaches, including CSS integration, validation, and responsive fixes. The repository contains relevant source files and Git history that make several changes traceable. Deduction: some historical checks and referenced artifacts are not fully reproducible; statements about prior manual testing are accepted as team records, not independently re-performed. |
| **7. Commit history** | 5 | **5** | The `pa2` history records separate screen implementations, AI documentation, screenshot additions, stylesheet integration and later HTML validation fixes, culminating in `5020fb1`. Commit messages identify meaningful tasks rather than a single final dump. |
| **Total** | **100** | **91** | **18 + 23 + 19 + 8 + 9 + 9 + 5 = 91.** |

## 2. Verification performed on the current working tree

- Assessed root project files at base commit `5020fb1` plus the local select-label fix, refreshed Schedule screenshots, and responsive check update. These follow-up files still need to be applied to `pa2`.
- Confirmed all nine screenshot paths are present. The Schedule screenshot set was recaptured at device scale factor 1 after the selected panelist label was shortened.
- Reviewed all three saved Nu HTML Checker results; each reports 0 errors and 0 warnings. The panelist change only shortens visible option labels and does not alter markup semantics.
- Ran Chromium with JavaScript disabled at 360, 768, and 1280 px for each of the three pages. All nine cases reported client width equal to scroll width, no measured element beyond the page edge outside the table scroller, no standalone button/link under 44px, and no unlabeled form controls.
- Inspected the new 360 px Schedule screenshot: the selected label fits, full panelist names wrap in the helper below, and the wide schedule table remains contained in its own scrolling region. This is not a keyboard, screen-reader, or full contrast audit.

## 3. What we completed well

We delivered three linked static screens using plain HTML and a shared CSS file. Each screen includes its portion of the executive recruitment workflow, with concrete campaign/application/interview information rather than placeholder layouts. The navigation refers to existing files so reviewers can open the sequence locally. Responsive screenshots are present for all three viewport widths and all three pages.

We also resolved several integration and quality problems during the work. In particular, we fixed the Campaign page's invalid ARIA group markup, corrected a malformed closing tag that produced W3C nesting errors, and reconciled the Campaign duration label with its displayed date range. The repository includes validator-result screenshots and an actual multi-commit Git history.

## 4. What we did not manage / remaining weaknesses

**Cross-screen data consistency.** Application Review shows eight applications with only three shortlisted (`CF26-001`, `CF26-003`, and `CF26-008`). Interview Scheduling shows eight shortlisted applications using a separate `APP-*` list. These are not one consistent dataset, so the team should not claim complete workflow-state integration.

**Screenshots and source.** The Campaign and Review screenshots remain the current 1x captures from commit `5020fb1`; Schedule screenshots were refreshed after the local label fix. Screenshot PNG dimensions now match their CSS viewport widths. Apply the follow-up to `pa2` so the branch contains these updated Schedule files and the report.

**Readability and design uniformity.** Some explanatory text remains smaller than 16px. The three pages use a common CSS file but still reflect independently created visual styles. A documented contrast audit and keyboard walkthrough are not included.

**Other accessibility checks.** This pass did not complete keyboard traversal, screen-reader testing, a full contrast audit, or real-device testing. The W3C screenshots are saved validation artifacts; the live W3C upload was not repeated after the option-label change.

## 5. What we would do differently

First, define one campaign dataset with consistent application IDs, applicant names, shortlisted counts and interview assignments before dividing the work among teammates. Next, maintain shared CSS tokens and component rules from the first screen rather than integrating separate stylesheet versions late in the assignment. Re-run the final checks if any source changes afterward.

