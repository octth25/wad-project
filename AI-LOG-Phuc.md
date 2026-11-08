# AI-LOG.md — CSC13008 PA#2

**Project:** ClubFlow — Responsive Static Prototype  
**Course:** CSC13008 — Web Application Development  
**Assignment:** PA#2  
**AI tool:** ChatGPT (OpenAI)

## 2026-11-05 — PA#2 requirements and implementation planning

Tool: ChatGPT (OpenAI).

Asked for: Analyze the PA#2 requirements, identify the deliverables, and plan the implementation of three responsive HTML/CSS screens.

Kept: The breakdown of the three screens, the responsive viewport requirements (360px, 768px, and 1280px), the JavaScript-disabled constraint, and the checklist for HTML, CSS, screenshots, and Git history.

Changed: Adapted the implementation plan to the team's division of work, with Create Recruitment Campaign assigned to my contribution and Application Review and Interview Scheduling handled by other team members.

Rejected: Treating the assignment as a fully functional web application. PA#2 requires static responsive prototypes rather than a completed backend or interactive application.

## 2026-11-06 — Create Recruitment Campaign screen implementation

Tool: ChatGPT (OpenAI).

Asked for: Help implement `index.html` and its CSS based on the supplied Screen 1 design and the team's project rules.

Kept: The semantic HTML structure, campaign overview form, recruitment position cards, navigation elements, reusable CSS classes, and mobile-first responsive layout.

Changed: Organized the implementation for integration with the team's repository and shared `styles.css`, rather than keeping an isolated stylesheet for Screen 1.

Rejected: Replacing the existing root `AGENTS.md` with a separate generated rules file, because the team repository already maintained its own project instructions.

## 2026-11-06 — GitHub branch management and code submission

Tool: ChatGPT (OpenAI).

Asked for: Explain how to clone the team repository, work on a personal branch, commit Screen 1 files, and push changes without modifying the shared `main` branch.

Kept: The Git commands for checking branches, staging selected files, creating meaningful commits, pushing to a named branch, and inspecting Pull Requests.

Changed: Adjusted the Git workflow when the team established `pa2` as the integration branch, rather than assuming that all contributions should be merged directly into `main`.

Rejected: Pushing unfinished integration changes directly to `main` and using force-push commands to bypass repository history or synchronization problems.

## 2026-11-07 — Shared stylesheet integration

Tool: ChatGPT (OpenAI).

Asked for: Explain how to combine the Create Recruitment Campaign stylesheet with the existing Application Review stylesheet without deleting another team member's CSS.

Kept: The approach of preserving existing styles, identifying page-specific selectors, and using separate page classes to reduce unintended styling effects.

Changed: Adapted the CSS integration process to the actual repository structure, where multiple HTML files referenced the same root `styles.css`.

Rejected: Replacing the entire shared stylesheet with the Screen 1 stylesheet. This would remove styles required by Application Review and potentially break other screens.

## 2026-11-08 — CSS debugging across three screens

Tool: ChatGPT (OpenAI).

Asked for: Review `index.html`, `review.html`, `schedule.html`, and the combined `styles.css` to identify why the Campaign and Scheduling pages were displaying incorrectly.

Kept: The identified causes: the missing `campaign-page` body class, the incorrect `scope` selector, and missing Interview Scheduling styles in the combined CSS.

Changed: Updated the page-specific CSS integration approach and corrected the Campaign HTML class and selector issues. The Scheduling styles also had to be restored from the team's existing implementation.

Rejected: Treating a successful CSS file merge as proof that all three screens rendered correctly. The investigation showed that Git-level integration and visual correctness are separate checks.

## 2026-11-08 — Responsive testing and screenshot preparation

Tool: ChatGPT (OpenAI).

Asked for: Explain how to capture full-page screenshots of `index.html` at 360px, 768px, and 1280px using Chrome DevTools with JavaScript disabled.

Kept: The viewport dimensions, Chrome responsive mode procedure, JavaScript-disabled testing instructions, full-page screenshot command, and screenshot organization guidance.

Changed: Followed the full-page capture workflow instead of relying on ordinary desktop screenshots, which could omit content below the visible viewport.

Rejected: Using screenshots captured only at the desktop window size as evidence for all responsive breakpoints.

## 2026-11-08 — Git synchronization and screenshot submission

Tool: ChatGPT (OpenAI).

Asked for: Explain how to update the repository after teammates merged their changes, and how to commit and push Screen 1 screenshots to the shared `pa2` branch.

Kept: The procedures for fetching remote updates, verifying the current branch, staging only the intended screenshots, reviewing staged changes, and pushing explicitly to `origin pa2`.

Changed: Adapted the instructions to the latest shared repository workflow and the requirement to submit responsive screenshots alongside the static HTML/CSS prototype.

Rejected: Pushing to the previous temporary integration branch or forcing updates over newer commits from teammates.

---

## AI Usage Summary

ChatGPT was used as an implementation and troubleshooting assistant for requirements analysis, responsive HTML/CSS development, Git operations, stylesheet integration, debugging, and screenshot preparation.

The most important corrections involved integrating independently developed CSS files into one shared stylesheet. The initial approach did not preserve the appearance of every page: the Campaign styles were not applied because of a missing body class, a CSS selector was incorrect, and Scheduling styles were absent from the combined file.

These problems were identified by inspecting the HTML/CSS files and reviewing the affected page layouts. The proposed fixes were then incorporated into the team's integration workflow.

AI assistance did not replace responsibility for the submission. Source code, responsive behavior, screenshots, repository changes, and the final deliverables remain the responsibility of the student team.