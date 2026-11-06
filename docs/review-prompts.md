# Member 2 — Static Application Review prompts

Run these prompts in order. The deliverable is root `review.html` with scoped additions to the shared `styles.css`. The team has chosen static HTML/CSS for PA#2; React permission does not require using React. Inspect the current assignment before treating any old AI advice as a grading rule.

## 0. Align project instructions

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

## 1. Inspect and plan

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

## 2. Implement the static page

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

## 3. Improve responsive layout and accessibility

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

## 4. Verify and document the handoff

```text
Review the static page against the brief and AGENTS.md. Check the title, coherent campaign dates, statistics, separate applications per position, shortlist semantics, internal notes, list/detail readability, navigation and assets.
Do not test static mock actions as if they had JavaScript behavior. Record their limitations instead.
If browser tools are available, capture actual screenshots at 360px, 768px and 1280px as screenshots/review-360.png, screenshots/review-768.png and screenshots/review-1280.png.
Use an available HTML validator, fix reported errors, and record the validator and actual results under checks/. Do not claim official W3C validation unless it ran.
Update PROTOTYPE.md with the actual paths of implemented pages, opening instructions, sample data, static controls, differences from the reference and remaining work. This is a static submission: do not add a React build or dist requirement.
Collect original reference images in docs/pa1/ only from supplied source assets. Do not confuse reference images with implementation screenshots.
Prepare factual notes for Member 3's AI-LOG.md using prompts, issues and changes from this session; do not invent historical evidence.
```

## 5. Commit and open a pull request

```text
Inspect git status, origin/main, branch Trung and existing PRs before changing branches.
Use branch Trung for my contribution and preserve unrelated work. Do not reset history, force-push or push directly to main.
Stage only my Review page, scoped stylesheet changes, relevant documentation and genuine evidence.
Use commits that reflect actual work. Do not fabricate a separate responsive-fix commit when there was no such change.
Create or update a PR from Trung to main. If the previous PR from Trung was merged, create a new PR for the new changes.
Describe the implemented static screen, simulated controls, checks actually performed, and integration dependencies.
Do not merge automatically.
```
