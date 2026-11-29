# ClubFlow Prompt Brief (`brief.md`)

## PA#3 — Lê Đức Phúc (24127107)

These are the original Vietnamese prompts recorded from Phúc’s Codex sessions on `pa3` (Vietnam time), followed by reconstructed task briefs grounded in `AI-LOG.md`, `FRONTEND.md`, `checks/pa3/phuc/`, and Git commits on `pa3` for the major milestones where detailed step-by-step transcripts were not stored verbatim.

### November 26–27, 2026 — Original verbatim prompts (G0–G2, C1–C3, and PR #19 conflict resolution)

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

```text
tôi đã cập nhật file contract-check.mjs và file rubric 3 của pa3, và file readme trong folder C:\Users\Legion\Documents\javascript\wad-project, hãy đọc lại file
```

```text
hãy làm thêm những phần còn thiếu để hoàn thiện phần g0-g2
```

```text
hãy làm tất cả yêu cầu ở mục c1,c2,c3, tuân thủ các mục g0-g2 trước đó, sau khi hoàn thành mỗi bước nên có 1 commit
```

```text
hãy sửa các file đang bị confilct cho tôi
```

### November 28, 2026 — Original verbatim prompt (Release verification and peer review)

```text
đây là phần phân công tiếp theo của nhóm tôi, hãy làm phần của phúc
```

The attached team table assigned Phúc the FRONTEND.md update and full-flow evidence, the demo account and route checks, the original checker on the default seed, and peer review of Trọng's C4 and C8–C10 work.

### November 26, 2026 — G0–G2 contract/mock foundation, shared client foundation, and `MOCK_SCENARIO=first-run` (Reconstructed task brief)

> *Reconstructed from `AI-LOG.md`, `checks/pa3/phuc/client-foundation.md`, and commits `08fe201`, `e296d0b`, `a4e2c56`, `017cf81`, `5abf563`, `c0ca994`, `2a8aa2e`, and `380283d` (not a verbatim prompt transcript).*

```text
Record G0 foundation decisions and author the G1 HTTP contract in docs/api/ (ordered runnable examples matching the supplied tools/contract-check.mjs and rubric, including /api endpoint index, failed publishing, and Unassigned schedule examples).
Implement the dependency-free Node mock API in mock/ with one in-memory server process, four response modes (normal, slow, error, empty), mock-local demo phase advancement, overlap validation, and integration tests in mock/tests/server.test.mjs.
Build the shared React/Vite/BrowserRouter client foundation under client/ (one AuthContext, relative /api HTTP client, route catalog, shared layout, return-path guard, and sign-out transition).
Add the C3 first-publication contract amendment (2a8aa2e) and opt-in MOCK_SCENARIO=first-run empty-campaign startup in mock/ (380283d) while keeping the default seeded startup intact for contract-check.mjs and direct A01/A02 URLs.
```

### November 26–27, 2026 — C1–C3 implementation and PR #19 integration (Reconstructed task brief)

> *Reconstructed from `AI-LOG.md`, `checks/pa3/phuc/c1-campaign.md`, `c2-auth.md`, `c3-campaign.md`, and commits `1202871`, `61e4531`, `3a6d156`, `5fc6908`, `3f50c32`, and `3265f7c` (not a verbatim prompt transcript).*

```text
Implement C1 (Public Campaign view at / and /campaigns/current with API-backed copy/positions/dates and Apply handoff), C2 (Sign-In at /login, role routing, session restoration, field validation, duplicate-submit guard, and role-home links), and C3 (Executive Campaign Editor at /executive/campaign and private preview at /executive/campaign/preview with save, publish, field errors, demo phase transitions, and confirmed read-only lock) in separate commits with client unit tests, headless Chrome/Nu checks, and screenshots under screenshots/pa3/phuc/.
Synchronize PA#3 demo account passwords to wad-hcmus2026 in mock/data/accounts.json (5fc6908) and resolve PR #19 merge conflicts with pa3 (3f50c32), connecting C1's Apply links to the real C5 form and verifying client tests, mock scenarios, and the 49/49 contract checker run.
```

### November 28, 2026 — `FRONTEND.md` documentation, demo accounts, C1–C11 walkthrough, and default-seed checker (Reconstructed task brief)

> *Reconstructed from `AI-LOG.md`, `FRONTEND.md`, `checks/pa3/phuc/final-validation.md`, and commits `f166f60` and `ca25242` (not a verbatim prompt transcript).*

```text
Update FRONTEND.md with the integrated PA#3 route table, first-run walkthrough guide, and four verified demo credentials (wad-hcmus2026).
Run an end-to-end headless Chrome walkthrough against the Vite preview build on one MOCK_SCENARIO=first-run, MOCK_MODE=normal mock from empty campaign creation (C1–C3) through setup, application, screening, scheduling/confirmation, assessments, and per-application result publication (C4–C11), recording 19 direct route checks and 114 API responses in checks/pa3/phuc/final-first-run.json.
Run repeatable verification on pa3 commit 4644c36: client unit tests (23/23), Vite production build, mock tests (3/3 scenarios), and the original tools/contract-check.mjs on a fresh default-seed normal mock (49/49 examples, 30/30 endpoints, 0 failures; recorded in checks/pa3/phuc/final-contract-normal.json and checks/pa3/phuc/final-validation.md).
```

### November 28, 2026 — Peer review of Trọng's C4 and C8–C10 features (Reconstructed task brief)

> *Reconstructed from `AI-LOG.md`, `checks/pa3/phuc/final-review.md`, and commits `ec2eb05` and `7d89b08` (not a verbatim prompt transcript).*

```text
Perform a read-only peer review of Trọng's C4 (Interview Setup), C8–C9 (Interview Scheduling & Confirmation), and C10 (Interviewer Assigned Interviews & Assessments) in the integrated PA#3 build at commit 4644c36 without modifying feature or mock code.
Verify confirmation blockers (open applications, pending A02 with server applicationIds surfaced, applicant overlap, unassigned row), post-confirmation write locks across C3/C4/C7/C8–C9 (409 SCHEDULE_LOCKED), pre-/post-confirmation interviewer schedule and PDF visibility with Executive-only note privacy, assessment timing and duplicate guards (409 INTERVIEW_NOT_FINISHED, 409 ASSESSMENT_EXISTS), wrong-role denial, and 12 responsive layout checks at 360/768/1280 px.
Record the observed evidence and explicit scope limits in checks/pa3/phuc/final-review.md and link it in FRONTEND.md and AI-LOG.md.
```

## PA#3 — Hoàng Quang Trung (24127576)

These are the original English instructions Lead sent to Trung’s Agent Code chat, in chronological order. Dates use Vietnam time.

### November 26, 2026 — C11 G1 contract amendment

```text
Prepare the ClubFlow PA3 G1 contract amendment for Trung's C11 scope.
The team decisions are final. Read the current pa3 versions of
docs/api/08-results.md and docs/api/README.md before drafting.

Replace batch publishing with POST /api/applications/:id/result/publish.
Only a shortlisted application with a confirmed interview and a submitted
assessment can receive a final decision and be published. CV-rejected
applications stay Rejected and do not receive a final Fail or a result
notification.

Draft runnable examples where A01 and A02 both have unpublished decisions.
Publish A01 and show that A02 remains unpublished. Repeat the A01 publish
request and verify that only one notification exists for A01. Document the
repeat response and the failures for ineligible applications using the
existing error format. Update the endpoint index and Changes section.
Preserve the checker’s execution order on the default seeded mock.

Return the proposed Markdown diff and flag any compatibility issue. Keep
this round read-only. Leave mock and UI changes for later, and do not
switch branches, stage, commit, push, or open a PR.
```

### November 26, 2026 — C11 mock implementation

```text
Implement the ClubFlow PA3 C11 mock update for Trung in the existing checkout, on local branch Trung at the reviewed contract commit e08a3e0. Start with git status and verify the branch/base before editing. Preserve any unrelated work. Do not fetch, switch branches, create worktrees, stage, commit, push, or open a PR.

Read AGENTS.md, docs/api/08-results.md, and the endpoint index in docs/api/README.md. The C11 contract at e08a3e0 is authoritative. Keep this slice to the C11 mock handler and its existing integration coverage. Preserve the contract wire shapes and the original checker. Leave C3, React, shared dependencies, and unrelated resources alone.

Replace the batch mock route with POST /api/applications/:id/result/publish as specified. GET /api/results includes only shortlisted applications with confirmed interviews, including rows still awaiting assessment. Both record and publish must enforce the documented eligibility and error order for the targeted application. A rejected application must remain Rejected and have neither a final decision nor a notification. An eligible application with no recorded decision has the documented publish conflict. Repeated or concurrent publication must preserve the first published timestamp and the single notification. Publishing A01 must leave an existing draft on A02 unchanged and private. Keep ownership guards and response modes intact.

Update mock/tests/server.test.mjs only as needed to cover the revised contract. Exercise both draft outcomes, publish A01, retry it, check A02 remains unpublished, check only one notification, and verify the rejected and unmet prerequisite cases. Run the mock integration suite. Run the original tools/contract-check.mjs from the repository root on a separately started fresh default-seed normal mock. Include coverage, failures and notes, and use --strict-values to verify the timestamp, result isolation and notification count. Stop the server you started. Do not replace the committed evidence for earlier rounds. Report exact commands, exit codes, results and anything unverified.

Return the focused diff and evidence to Lead with changes unstaged. Lead will independently review and give Trung the proposed commit commands for approval. No Git writes or external publication in this turn.
```

### November 26, 2026 — C5 Apply and C6 My Applications

```text
Implement ClubFlow PA3 C5 (Apply) and C6 (My Applications) for Trung in the existing checkout on local branch Trung, starting from 671edc5. Verify git status, branch and base before editing. Preserve unrelated changes. Do not fetch, switch branches, create worktrees, stage, commit, push, or open a PR.

Read AGENTS.md, FRONTEND.md, docs/api/README.md, docs/api/02-campaigns.md and docs/api/04-applications.md first. Use the existing React/Vite, BrowserRouter, auth context, API client, shared feedback and form components. Follow the repo's applicable skills. Keep application feature code and scoped styles under client/src/features/applicant/ with its domain API module under client/src/api/. Make only the route registration and Applicant navigation changes in the shared shell that are necessary to reach C5/C6. Report any further cross-owner integration needed, including the C1 Apply link if Phuc's campaign screen is absent. Preserve root PA2 assets, existing scaffolds, C7/C11 UI, mock, contracts, checker, and dependencies.

Register Applicant-only routes /positions/:positionId/apply, /applications, and /applications/:id. Make the list and detail reachable through the app, with reload, Back and signed-out return paths supported through the shared guards. Source all domain data from documented relative /api requests. Handle loading, Retry, empty and missing records and clean up stale reads when routes/accounts change.

C5: Load the public campaign/position and club availability from the API. Implement the fixed form with student details, PDF up to the documented 5 MiB, motivation up to 300 words, and club-provided availability. Send the documented JSON with canonical base64 PDF data. Map dotted server field errors, preserve entered values/file while mounted on failure, and prevent duplicate clicks. Follow the contract's 201 new versus 200 existing behavior and open the returned application ID. A duplicate opens the existing record even if the campaign has closed. A new submission to a closed campaign must show the API error and retain input. Do not change the mock to suit the UI.

C6: Show one row per owned application and its screening status. Deep-link to each application, including seeded A01 and A02. Render only the confirmed interview and published result returned by the API. Keep screening Rejected distinct from final Fail. Support authenticated PDF access through the shared client when present, with accessible feedback and safe object URL cleanup. Do not expose internal notes or use client fixtures as fallbacks.

Verify npm --prefix client test and npm --prefix client run build. Where the local browser permits, check signed-out direct link and login return, wrong role, A01/A02 separation, successful and duplicate submissions, closed-window input retention, PDF and 300/301-word validation, and Applicant visibility before and after publication. Check 360, 768 and 1280 px with JavaScript enabled, keyboard/form accessibility, no page overflow, and the normal, slow, error and empty mock modes. Keep server instances isolated and stop the ones you start. Report exact commands, actual outcomes and any checks you could not run. Leave the diff unstaged for Lead review and wait for Trung to approve proposed commit commands.
```

### November 26, 2026 — C7 Executive Application Review

```text
Implement ClubFlow PA3 C7 (Executive Application Review) in this existing checkout on local branch Trung, based on 634cea4. Verify branch, HEAD and git status first. Preserve unrelated work. Do not fetch, switch branches, create worktrees, stage, commit, push, or open a PR.

Read AGENTS.md, FRONTEND.md, docs/api/README.md, docs/api/05-screening.md, docs/api/04-applications.md, and the schedule confirmation/read parts of docs/api/06-schedules.md. Use the existing React/Vite, BrowserRouter, shared API client, auth context, feedback and shared CSS tokens. Follow applicable repository skills. Keep the feature and scoped styles under client/src/features/review/ and domain API code in client/src/api/screening.js. Reuse existing code where suitable without altering the working Applicant flow. Only touch shared routing and Executive entry navigation as needed.

Register Executive-only /executive/applications and /executive/applications/:id. The list and selected details must be readable together at 360, 768 and 1280 px, with an inline panel stacked on narrow screens. Use a deep-linkable route, preserve query/filter/page state on open/close and Back/reload, handle unknown or inaccessible IDs, and prevent stale responses from replacing newer list or detail data. Support loading, retryable errors and empty states. Scope read and mutation state to the current session and application.

Use documented relative /api requests. Implement API-backed campaign statistics, search, screening status filter, documented sort values, pagination, and authenticated CSV export for all matches with the current search/filter/sort independent of page. Use API stats for campaign totals, not the visible page or an invented dataset. Display the selected application’s motivation, CV metadata and authenticated PDF download, and allow Executive-only note saves including clearing the note. Map field errors accessibly and keep a failed note draft. Shortlist or reject only the selected application, refresh data and counts, and prevent repeat actions while pending. Keep note saves and screening decisions consistent. Reflect the confirmed schedule write lock using documented API state and responses; report stale-state conflicts honestly. Show the Continue to Interview Scheduling handoff once there is a shortlisted application. Use the intended /executive/schedule route; if Trọng's screen is absent, surface that integration dependency without implementing C8/C9 or routing the button into an unrelated screen.

Do not edit docs/api, mock, checker, dependencies, PA2 assets, C11 UI, or C5/C6 behavior. Verify npm --prefix client test and npm --prefix client run build. Use Chromium against isolated mock instances to exercise role guard/deep links, URL filter persistence, separate A01/A02 decisions and notes, page and export filters, PDF, confirmed lock, all four mock modes, keyboard/label behavior and 360/768/1280 px overflow. Record actual commands and outcomes, including any unverified Nu checks or missing teammate screens. Stop owned processes. Return focused, unstaged changes, exact changed files and test evidence for Lead to review before Trung approves any commit.
```

### November 27, 2026 — C11 client results and notifications

```text
Implement the ClubFlow PA3 C11 client slice in the existing checkout on the local Trung branch, using 43dc102 as the last reviewed checkpoint. Verify the current branch, HEAD, and working tree first. Preserve unrelated work. Do not fetch, switch branches, create worktrees, stage, commit, push, or open a PR. Follow the repository's applicable skills.

Read AGENTS.md, FRONTEND.md, docs/api/08-results.md, and the endpoint index in docs/api/README.md. The C11 contract is e08a3e0 and its mock implementation is 671edc5. Use the existing React/Vite, BrowserRouter, auth context, shared API client and feedback, and CSS tokens. Put client code and scoped CSS under client/src/features/results/ with its domain API module under client/src/api/. Register Executive-only /executive/results and Applicant-only /notifications, and provide links through their signed-in homes. Update only the relevant C11 route rows and implementation status in FRONTEND.md to reflect the per-application endpoint and registered routes. Keep mock, docs/api, checker, dependencies, PA2 assets, and unrelated features untouched.

For the Executive, load GET /api/results. Show each confirmed shortlisted application independently, its assessment or a visible awaiting-assessment state, and its draft or published outcome. Save Pass or Fail per application via PUT /api/results/:id. Publish only the selected application's saved decision via POST /api/applications/:id/result/publish. Keep unsaved decision edits distinguishable from saved drafts so the UI cannot accidentally publish an older choice. Disable mutations for rows awaiting assessment or already published and prevent duplicate requests while a mutation is pending. Preserve the draft and expose an accessible error on failure. Refresh or reconcile only as necessary using API data. A publication or retry on A01 must never publish A02. Keep screening Rejected separate from final Fail and do not put rejected CVs in the results UI.

For the Applicant, load GET /api/notifications using the signed-in session, show published outcomes only, and link each notification to its own existing C6 application detail. Do not make decision drafts, assessments, internal notes, or another applicant's records visible. Use loading, retryable error and empty states on both routes. Abort or ignore stale reads/mutations when leaving a route or changing accounts. Use semantic, responsive UI, visible labels, keyboard access and adequate touch targets.

Run npm --prefix client test and npm --prefix client run build. Where the browser permits, verify on isolated local mocks: direct routes and sign-in return, wrong-role denial, no result before confirmation, awaiting assessment after confirmation, recording both A01 and A02, publishing A01 only, one A01 notification linking to the correct C6 detail, then independently publishing a different A02 result. Exercise a failed mutation with draft retention, per-application API requests, retry/refresh, normal/slow/error/empty modes, and label/overflow checks at 360, 768 and 1280 px. If C8–C10 screens are absent, prepare their prerequisite state through the documented mock APIs and report that distinction. Report exact commands and observed results, with Nu or other unverified checks called out. Stop isolated processes. Return changed files and evidence with the diff unstaged for Lead's review. Wait for Trung to approve commit commands.
```

### November 29, 2026 — C7 Retry and documentation, Phase 1

Lead dispatched the following two-phase instruction to Agent Code. Only Phase 1 was released in this handoff.

```text
ClubFlow PA#3 — C7 Retry polish and final documentation. Work in two phases. The shared checkout was clean on Trung at 1d5c6ae when Lead checked. Local pa3 was de9d9f7. Recheck before any edits. Keep work unstaged for Lead review and Trung's explicit approval. Do not commit, push, merge, create a branch or worktree, or move changes across branches. Leave docs/api/, mock/, tools/, the PA#2 root prototype, and teammates' feature folders untouched.

Phase 1 — implement now on Trung
- In client/src/features/review/, coordinate recovery so clicking any rendered “Thử lại” on /executive/applications/A01 retries every currently failed and retryable read on the screen: schedule status, screening list, and the currently selected application detail. Leave successful and in-flight reads alone. Preserve existing role/403 behavior, route and filter state, normal mutation refresh, and stale-response cancellation. Keep changes in the review feature files necessary to wire this. Wrap the enabled C7 → C8 Link in div.review-handoff to match the other state’s spacing.
- In Trung's PA3 AI-LOG.md section, replace the stale checks/pa3/integrated-first-run-a3f439f.md reference with the walkthrough already described in that section and a relative link to checks/pa3/phuc/final-validation.md. Keep the distinction between the Lead run and Phúc's committed run and retain the actual limitations. Add the genuine C7 prompt and observed results to the log using the existing format. Append this dispatched Phase 1 prompt verbatim to Trung's PA3 brief.md section.
- Check git diff -- docs/api mock is empty, run git diff --check, npm.cmd --prefix client test, and npm.cmd --prefix client run build. Then verify headless Chromium at /executive/applications/A01. Sign in as Executive. Make the three reads fail under the error mock, restart only the isolated mock on the same port in normal mode, and click one visible Retry button without refreshing or re-navigating. Show the three reads recovered, the drawer/list are visible, the schedule state was loaded, and no document reload took place. Use fresh failed states for each visible Retry entry point if feasible and report which ones actually ran. Switching mock modes is an external test step.
- Return the unstaged diff, changed-file list, exact observed outputs, and any unverified cases. Stop before changing branches or starting Phase 2.

Phase 2 — queued for a separate handoff on pa3
Start only when Lead explicitly releases Phase 2 and the existing checkout is clean on pa3 at the agreed integration baseline. Lead must first resolve Phase 1 review and integration, including how the local Routes commit 1d5c6ae reaches pa3. Leave Phase 2 unstaged for review as well.
- AGENTS.md: under “## PA#3 Application”, state that client implementation must not edit docs/api/ or mock/. If a required endpoint or field is missing, stop that client work and report the exact gap to its owner.
- brief.md: remove the four explicitly labeled “(Reconstructed task brief)” blocks from Phúc's PA3 section, including their erroneous route examples. Preserve authenticated prompts and other contributors' existing text. Append this dispatched Phase 2 prompt verbatim. Record any historical prompt-provenance gaps accurately without creating replacement prompts or claiming full verbatim coverage.
- FRONTEND.md: under “## Verification”, add relative Markdown links to checks/pa3/trong/c4-c8-c9-c10-checks.md and checks/pa3/trong/review-trung-c5-c6-c7-c11.md. Preserve the concrete Routes table once integrated.
- SELF_ASSESSMENT_REPORT.md: cite the exact assessed pa3 baseline before these unstaged edits and label the scope clearly, without trying to cite the future commit that will contain the report. Remove the deleted walkthrough path and replace the stale “prompt summaries” wording with an accurate statement about the provenance of the submitted prompts. Do not silently change the score or claim gaps are closed without evidence. Convert cited check paths to clickable relative Markdown links; verify cited local files and links resolve. Add a brief “## 6. What we would do differently” grounded in what the team actually observed. Flag any evidence gap that affects the score for Lead.
- Run git diff -- docs/api mock, git diff --check, npm.cmd --prefix client test, npm.cmd --prefix client run build to refresh client/dist/, node --test mock/tests/server.test.mjs, and node tools/contract-check.mjs against a fresh isolated normal seeded mock. Return exact counts, failures, notes, exit codes and the unstaged diff. Preserve real prompts and observed results throughout.
```

## PA#3 — Nguyễn Hải Trọng (24127311)

These are the real prompts used in Antigravity (Gemini) for Trọng’s PA#3 scope (C4, C8–C9, C10, post-merge alignment, review fixes, peer review of Trung’s features, and PA#3 release documentation), in chronological order (Vietnam time).

### November 26, 2026 — Step C4 Interview Setup

```text
You are implementing Step C4 (Interview Setup) for ClubFlow PA#3, owned by Nguyễn Hải Trọng (24127311).
Read AGENTS.md, FRONTEND.md, docs/ClubFlow-final-project-brief.pdf, docs/api/README.md, docs/api/03-interview-setup.md, and inspect the existing foundation files in client/src/ first.
Do NOT edit docs/api/, mock/, root PA#2 files, or apps/. Create feature files ONLY under client/src/api/interviewSetup.js and client/src/features/interview-setup/, wire ONLY /executive/interview-setup into client/src/app/routes.jsx, and call ONLY documented relative /api/... endpoints via client/src/api/http.js.
Implement loading on mount, assigning interviewers to positions, configuring interviewer slots, selecting active rooms, choosing slot duration (15/20/30 min), accessible validation and API 400 field-error mapping, confirmed read-only state, all 4 mock modes, and responsive/semantic checks at 360px/768px/1280px. Run git diff -- docs/api mock, npm --prefix client run build, verify across all 4 modes, and start Member Trọng's PA#3 log in AI-LOG.md.
```

### November 26, 2026 — C4 Slot Duration `<select>` Visual QA Fix

```text
During manual visual testing of C4 (/executive/interview-setup), the placeholder option `-- Chọn thời lượng --` inside the slot duration `<select>` ("Thời lượng mỗi ca (phút)") gets slightly clipped under the dropdown arrow.
Fix this in client/src/features/interview-setup/ ONLY: shorten the placeholder option label (e.g. `Chọn thời lượng`), ensure generous column width & right padding in the timing grid at 360px/768px/1280px with >= 44px height and zero horizontal page scroll, preserve existing validation and mock-mode behavior, verify with npm --prefix client run build and git diff -- docs/api mock, and draft a brief note for AI-LOG.md.
```

### November 26, 2026 — Steps C8 Interview Scheduling & C9 Approve & Confirm Schedule

```text
You are implementing Steps C8 (Interview Scheduling) and C9 (Approve & Confirm Schedule) for ClubFlow PA#3, owned by Nguyễn Hải Trọng (24127311).
Read AGENTS.md, FRONTEND.md, docs/ClubFlow-final-project-brief.pdf, docs/api/README.md, docs/api/06-schedules.md, and inspect client/src/api/http.js, client/src/shared/, and client/src/app/routes.jsx first.
Do NOT edit docs/api/, mock/, root PA#2 files, or apps/. Create feature files ONLY under client/src/api/schedules.js and client/src/features/scheduling/, and wire ONLY /executive/schedule into client/src/app/routes.jsx.
Implement C8 scheduling parameters form + Generate/Regenerate, API-derived summary cards, submit-based search/filter toolbar without per-keystroke requests, schedule table inside an overflow-x: auto wrapper with Edit/Resolve/+ Assign Slot row actions, Save Changes, CSV export, and C9 pre-confirmation summary, confirmation guard blockers, and Confirmed read-only state across all 4 mock modes and 360px/768px/1280px. Verify and log in AI-LOG.md.
```

### November 27, 2026 — Read-Only Alignment Audit After Syncing `origin/pa3`

```text
We just synced origin/pa3 into branch Trọng, bringing in teammates' latest updates to docs, API contracts, mock routes, shared client utilities, and C1–C3 / C5–C7 / C11 features.
Before I start implementing Step C10, perform a read-only alignment audit (do NOT edit any files yet) to verify whether my existing C4 (interview-setup) and C8/C9 (scheduling) code is still 100% aligned with the updated repository (409 CAMPAIGN_NOT_PUBLISHED vs SCHEDULE_LOCKED, POST /api/demo/advance, RoleHome homeLabel/routes.jsx integration, shared utilities, and C10 pre-check). Run npm --prefix client run build and npm --prefix client test.
```

### November 27, 2026 — Apply Post-Merge Integration Adjustments

```text
Apply the 4 integration adjustments identified in your alignment audit ONLY (do NOT edit docs/api/, mock/, root PA#2 files, or teammates' feature folders):
1. Add homeLabel: "Thiết lập phỏng vấn" to interviewSetupRoutes in client/src/features/interview-setup/InterviewSetupPage.jsx.
2. Add homeLabel: "Lịch phỏng vấn" to scheduleRoutes in client/src/features/scheduling/InterviewSchedulePage.jsx.
3. Update createReviewRoutes() to createReviewRoutes({ scheduleAvailable: true }) in client/src/app/routes.jsx.
4. Load published campaign positions in InterviewSetupPage.jsx via client/src/api/campaigns.js to support MOCK_SCENARIO=first-run & dynamic positions while preserving empty mode.
Verify with git diff -- docs/api mock, npm --prefix client test, and npm --prefix client run build.
```

### November 27, 2026 — Step C10 Interviewer Assessments & Full C4/C8–C10 Self-Check

```text
You are implementing Step C10 (Interviewer Assigned Interviews & Assessments) and running the self-check verification for C4, C8, C9, and C10, owned by Nguyễn Hải Trọng (24127311).
Do NOT edit docs/api/, mock/, root PA#2 files, or apps/. Create files ONLY under client/src/api/assessments.js and client/src/features/interviewer/, and wire ONLY interviewerRoutes into client/src/app/routes.jsx.
Implement session-isolated /interviewer/interviews and /interviewer/interviews/:id with confirmed-only assignments, pre-confirmation empty state, 403/404 guards, PDF CV download via /api/applications/:id/cv, accessible assessment form (score 1..5, feedback 1..2000 chars), 409 INTERVIEW_NOT_FINISHED input retention, 409 ASSESSMENT_EXISTS refresh, and in-place 201 read-only transition. Add lightweight unit tests in client/tests/, verify all 4 owned routes across all 4 mock modes, 360px/768px/1280px, and W3C Nu HTML validation, save evidence in checks/pa3/trong/ and screenshots/pa3/trong/, and update AI-LOG.md.
```

### November 28, 2026 — Branch Review Feedback Fixes (`applicationIds` & `FRONTEND.md`)

```text
I received two review feedback items on branch Trọng. Inspect the codebase to confirm both issues, apply minimal, clean fixes, and verify with tests and build:
1. Preserve applicationIds (and extra documented error details) in client/src/api/http.js so C9 confirm 409 errors for unscreened applications display the exact blocking ID(s) clearly in client/src/features/scheduling/InterviewSchedulePage.jsx.
2. Update FRONTEND.md integration status for C4, C8–C9, and C10 without altering teammates' entries.
Add a unit test in client/tests/, run git diff -- docs/api mock, npm --prefix client test, and npm --prefix client run build, and log in AI-LOG.md.
```

### November 28, 2026 — Read-Only Peer Review of Trung's C5/C6, C7 & C11 Features

```text
Perform a thorough, read-only peer review of Trung's PA#3 features (C5/C6 Applicant Flow, C7 Executive Screening, and C11 Final Results & Notifications) on the current branch, focusing especially on cross-feature handoffs with my features (C7 → C8 Scheduling and C10 Assessments → C11 Per-Application Result Publication).
Do NOT edit any source code, docs/api/, or mock/ files. Write an evidence-based peer-review report to checks/pa3/trong/review-trung-c5-c6-c7-c11.md and summarize key findings and any action items for Trung.
```

### November 28, 2026 — PA#3 `brief.md` & `SELF_ASSESSMENT_REPORT.md` Update

```text
Update brief.md and rewrite SELF_ASSESSMENT_REPORT.md for PA#3 on branch pa3, grounded strictly in verified files, real test/check outputs, and existing evidence in this repository. Do NOT edit docs/api/, mock/, client/src/, or teammates' check/screenshot files. Never fabricate PASS results, metrics, or prompts. Verify every referenced file path exists and flag any missing evidence before final build & ZIP packaging.
```

