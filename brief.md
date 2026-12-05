# ClubFlow Prompt Brief (`brief.md`)

## PA#3 — Lê Đức Phúc (24127107)

These are the original Vietnamese messages recorded from Phúc’s Codex sessions, in chronological order and Vietnam time. Task verification is recorded in [AI-LOG.md](AI-LOG.md).

### November 25–27, 2026 — G0–G2, C1–C3 and PR #19 conflict resolution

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
C3 — Create Recruitment Campaign (Phúc): Mock hiện khởi động với campaign đã publish để A01/A02 mở được trực tiếp. Luồng hiện tại chứng minh được Save as Draft → Preview → Publish lại. Phúc cho mình xin cách nhóm sẽ demo tạo campaign lần đầu: bắt đầu từ trạng thái nào, bấm qua những bước nào, và vẫn giữ được luồng chính với một campaign ra sao? Nếu nhóm định dùng luồng chỉnh sửa campaign có sẵn để đáp ứng C3, mình muốn xác nhận cách hiểu đó với giảng viên.
bạn tôi có câu hỏi như trên, hãy chốt phương án tối ưu và trả lời\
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

### November 29, 2026 — Documentation audit

```text
bạn tôi có những nhận xét như trong hình, hãy kiểm tra các file trong folder C:\Users\Legion\Documents\javascript\wad-project>  xem các nhận xét như trong hình có đúng không, nếu đúng hãy fix lại các lỗi đang được đề cập trong hình, ngoài ra kiểm ra xem file self_assessment_report.md cần sửa chỗ nào không, nếu có hãy sửa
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

Lead dispatched the following two-phase instruction to Agent Code. Phase 1 was released in this handoff, and Phase 2 was completed in the following handoff below.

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

### November 29, 2026 — Phase 2 final documentation and build verification

```text
ClubFlow PA#3 — Phase 2 final documentation and build verification.

PR #25 has merged. Use the existing clean checkout on pa3 at d2a61d0a53bfd4db29441c52b367ea52383a3072. Verify branch, HEAD, and git status before editing. Leave all changes unstaged for Lead review. Do not stage, commit, push, merge, change branches, or create a worktree.

PR #24 already added the client contract boundary in AGENTS.md, removed the four reconstructed prompt blocks in Phúc's section, added both Trọng evidence links under Verification in FRONTEND.md, and updated the report's prompt provenance and evidence links. Verify these are present. Preserve those files and the concrete Routes table. Keep edits to brief.md and SELF_ASSESSMENT_REPORT.md. Do not modify docs/api/, mock/, tools/, client source, PA2 root files, screenshots, or previously committed evidence. Refresh the local client/dist/ build for packaging.

- Append this actual Phase 2 dispatch verbatim to Trung's PA3 section in brief.md. Preserve the historical Phase 1 dispatch and existing prompts.
- Update SELF_ASSESSMENT_REPORT.md to assess the pre-edit pa3 baseline d2a61d0, including PRs #24–#25. Keep older runs attributed to their own revisions. Link the existing C7 coordinated Retry log entry and update the stale C7 handoff spacing note because PR #25 fixed that item. Retain the select-control note and other verified limitations. Add a concise "## 6. What we would do differently" grounded in existing evidence. Preserve the agreed 95/100 and pending extracted-ZIP smoke test. Flag any discrepancy for Lead. Verify every cited local file or directory and local anchor, and keep the evidence paths clickable.
- Run git diff -- docs/api mock, git diff --check, npm.cmd --prefix client test, npm.cmd --prefix client run build, node --test mock/tests/server.test.mjs, and node tools/contract-check.mjs against a new isolated normal seeded mock on its own port. Stop the process you start. Record exact observed counts, failures, notes, exit codes, and build output. Add only the actual new results to the report and distinguish them from historical browser and Nu runs.
- Return the unstaged diff, changed-file list, verification output, and any remaining gaps. Wait for Lead review and Trung's explicit approval before any commit.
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

## PA#4 — Phúc Lê Đức (24127107)

### December 1, 2026 — Local implementation and review handoff

```text
Tôi là Phúc Lê Đức, MSSV 24127107.
Hãy hoàn thành toàn bộ phần Phúc được giao trong PA4 team plan và để lại
một nhánh local có khoảng 5–7 commit để tôi review. Tôi sẽ tự push.

Đọc AGENTS.md, team plan tại
docs/superpowers/plans/2026-11-30-pa4-team-plan.md trên nhánh pa4,
docs/api/, FRONTEND.md và code PA3 liên quan. Dùng rubric PA4 nếu có
trong tài liệu tôi cung cấp.

QUYỀN QUYẾT ĐỊNH

- Tôi ủy quyền cho bạn tự quyết các lựa chọn kỹ thuật cần thiết để hoàn
  thành phần Phúc, kể cả các mục team plan đề xuất đem ra hội ý.
  Dùng quyết định đã chốt nếu có. Với mục còn mở, chọn phương án dựa trên
  rubric, khả năng tương thích PA3, khả năng chạy khi chấm và độ đơn giản
  khi tích hợp. Ghi phương án đã chọn, lý do và tác động đến Trung/Trọng.
- Bạn được chốt giao diện dùng chung cho bản triển khai local, gồm app
  factory/router, auth/error, config, migration/test fixture, demo clock
  và giao thức transaction/lock. Đánh dấu những lựa chọn còn cần cả nhóm
  xác nhận trước khi tích hợp. Ghi đúng nguồn quyết định trong tài liệu.
- Giữ API shape và quy tắc nghiệp vụ đã thống nhất. Seed chuẩn giữ
  Student A A01 Content, A02 Communications, Student B A03 Content,
  và lượt Events mới đầu tiên của Student A là A04. Dùng R3 đã thống nhất
  làm yêu cầu tương thích. Contract applications và C5 vẫn do Trung phụ
  trách. Các file/domain của Trung và Trọng là đầu vào để tích hợp.
- Nếu thiếu code của owner khác, hoàn thành phần Phúc bằng giao diện
  đã công bố và fixture test biệt lập. Ghi rõ phần tích hợp chưa chạy.
  Hỏi tôi khi thiếu thông tin thực sự chặn việc, khi phát hiện yêu cầu
  mâu thuẫn nhau, hoặc khi cần mở rộng phạm vi sang phần người khác.

GIT VÀ MÔI TRƯỜNG

- Chỉ làm trong checkout hiện tại trên máy tôi. Kiểm tra git status
  và ref PA4 đang có local. Tạo hoặc dùng nhánh local codex/pa4-phuc
  từ baseline PA4 đã xác minh. Giữ các thay đổi đang làm dở và chỉ stage
  file thuộc task. Dùng Git identity đã cấu hình.
- Tôi cho phép tạo nhánh và commit local. Không push, mở PR, merge vào
  nhánh chung, tạo worktree hoặc sửa lịch sử hiện có. Dùng DB và thư mục
  upload local biệt lập. Không đưa .env, mật khẩu, JWT secret, node_modules
  hoặc dữ liệu upload vào commit.

PHẠM VI TRIỂN KHAI

1. Dựng server/ gồm Express app, config, PostgreSQL pool, middleware
   chung, serializer lỗi, migration, seed và HTTP test harness.
   Bàn giao cách đăng ký router, auth, transaction và fixture để Trung
   và Trọng tích hợp. Kiểm tra cài từ lockfile bằng npm ci --ignore-scripts,
   test trên DB trống, seed hai lần và restart giữ dữ liệu.
2. Phụ trách docs/api/README.md, 01-auth.md và 02-campaigns.md.
   Implement auth/JWT/role guards, campaign C1–C3 và các kiểm tra
   thuộc Phúc: R1, S2, S3, login của S1 và auth/roles của S4.
   Kiểm tra campaign publish thất bại giữ bản nháp, public chỉ thấy
   bản đã publish và publish giữ liên kết hồ sơ/vị trí.
3. Implement phục hồi 401 trong auth context/API client React. Kiểm tra
   bằng Chromium với Express thật: reload, điều hướng, đăng nhập lại về
   đường dẫn nội bộ an toàn, 401 đến muộn từ phiên cũ, sai mật khẩu và
   lỗi mạng/500. Giữ API tương đối /api.
4. Tổng hợp BACKEND.md, ghi prompt thật vào brief.md và kiểm tra/chỉnh
   sửa thật vào AI-LOG.md. Lưu evidence trong checks/pa4/phuc/.
   Chuẩn bị gói review cho Trọng và review phần Trung nếu có bản local
   phù hợp. Ghi rõ các kiểm tra cần code của Trung/Trọng hoặc bản ZIP.
   Giữ prototype gốc, mock PA3 và scaffold apps/web, apps/api.

LỊCH SỬ COMMIT

Nhắm tới 7 commit có nội dung rõ ràng theo thứ tự sau. Điều chỉnh cách
gom nếu baseline đã có một phần công việc, nhưng giữ thứ tự contract,
test fail và triển khai cho từng hành vi thuộc phạm vi PA4.

1. chore(pa4): bootstrap Express, PostgreSQL and HTTP test harness
2. docs(pa4): define auth and campaign contracts and shared interfaces
3. test(pa4): add failing HTTP checks for auth and campaign rules
4. feat(pa4): implement JWT auth, role guards and demo account seeding
5. feat(pa4): implement persistent campaign draft and publication
6. fix(pa4): recover expired client sessions against Express
7. docs(pa4): record verification and backend handoff

Commit test phải chạy được trước khi triển khai và fail vì hành vi còn
thiếu. Ghi lệnh chạy, exit code và assertion thực tế. Nếu việc phục hồi
401 cần test hồi quy viết trước, đưa test đó vào commit test khi có thể
chạy độc lập. Tách thêm commit nếu thực sự cần để giữ lịch sử đúng.
Chạy lại test gốc sau khi triển khai. Nếu hành vi đã pass ở baseline,
ghi đúng kết quả. Giữ nguyên assertion và lịch sử red/green.

BÀN GIAO

Trước khi kết thúc, kiểm tra diff và git log so với baseline. Báo tên
nhánh local, SHA và nội dung từng commit, kết quả test/build/Chromium,
file bằng chứng và các quyết định tôi cần trao đổi với nhóm. Phân biệt
PASS, FAIL và NOT RUN dựa trên kết quả thật. Dừng ở bản local để tôi
kiểm tra và tự push.
```

### December 2, 2026 — Integrated PA4 follow-up on `Phúc`

```text
nhóm tôi nhận xét về các lỗi  và thiếu xót trong phần của tôi  như trong hình, hãy pull bản mới nhất của branch pa4 trên link github của nhóm tôi và làm các việc được đề cập trong hình ở phần của tôi, hãy làm thật chi tiết và đầy đủ, sau đó tự kiểm tra lại xem đã đủ các phần mà tôi được giao ở file 2026-11-30-pa4-team-plan.md
```

The prompt linked the [PA4 team plan](https://github.com/octth25/wad-project/blob/pa4/docs/superpowers/plans/2026-11-30-pa4-team-plan.md) and attached the team's feedback. Phúc's items in the image were to make explicit seed restore the marking state, test restart persistence separately, update Express rules and the backend handoff, rerun the clean Node 22/PostgreSQL 17 gates and expired JWT flow, and prepare a rebuilt ZIP for extraction review. The image listed Trọng's separate scheduling, assessment, contract-prerequisite and self-assessment tasks.

### December 4, 2026 — Grader configuration and nine-part BACKEND.md

```text
đây là phần việc tiếp theo của tôi trong pa4, hãy làm đầy đủ các việc được giao như trong hình,
```

The attachment asked for nonblank `JWT_SECRET` handling and server-relative `.env` loading. It also asked for the nine rubric sections in `BACKEND.md`, the exact server commands, the `application_results` schema, all 13 R/S rules with enforcement paths, exact test names and independently replayed HTTP or S2 shell examples, and removal of obsolete December 2 status notes.

## PA#4 — Hoàng Quang Trung (24127576)

### C7 screening read endpoints implementation

```text
Implement the reviewed ClubFlow PA4 C7 read endpoints on the existing Trung checkout at e2c1105. The committed C7 HTTP tests reproduced three 404 ROUTE_NOT_FOUND responses before implementation. Keep the tests intact and use docs/api/04-applications.md, docs/api/05-screening.md, and the current PA3 mock as compatibility references.

Add Executive-only GET /api/screening and GET /api/screening/export, and GET /api/applications/:id for Executive and the owning Applicant. Preserve the existing PATCH behavior and register the detail path after /applications/mine. Reuse the existing auth, campaign scoping and application projections. Keep the Executive note out of Applicant responses and CSV, and keep storage keys and non-contract fields private. Preserve the documented auth, ownership and missing-record responses. Seeded interview/result projections should remain null as currently modeled.

Share screening query validation and filtering across list and export. Preserve documented field errors, defaults, case-insensitive literal search, status filters, stable sort order, list pagination and campaign-wide stats. Export all matching rows in the same sort order, independent of pagination, with the documented five columns and mock-compatible content headers, escaping and empty result. Keep SQL values parameterized and use the existing published position titles.

Limit changes to the two route modules, application-records service if needed, and a screening query service if needed. Leave contracts, schema, mock, client, tests and other domains intact. Schedule/result enrichment and binary CV download are separate. Run the three C7 HTTP tests and full server suite against isolated PostgreSQL, plus git diff --check. Report exact commands, observed counts and limits, and changed files. Leave everything unstaged and do not commit, push, switch branches or create a worktree.
```

### C5 application-options implementation

```text
Implement the approved PA4 C5 application-options slice in the existing Trung checkout at 4d78fc5. The four HTTP tests in that commit reproduced three GET failures (404 ROUTE_NOT_FOUND) and a separate POST failure (400 VALIDATION_ERROR for a valid persisted availability window). Read AGENTS.md, docs/api/04-applications.md, and the existing Interview Setup repository and application route.

- Add Applicant-only GET /api/application-options with the documented {campaignId,date,windows} response, 404 CAMPAIGN_NOT_PUBLISHED for an unpublished campaign, and the existing JWT/role guards. Use the current persisted interview date and the existing listClubWindows repository function, preserving catalog order. Options remain readable when a published campaign is Closed.
- Use that same persisted club-window catalog for POST validation. Load it inside the existing campaign transaction after position resolution, the duplicate lookup, and the open-phase check. Remove the validator's demo-manifest dependency and preserve all existing validation, errors, owner scoping, and transaction/file cleanup behavior. Keep the closed and position-only duplicate paths intact.
- Change only server/src/routes/applications.mjs and server/src/services/application-submission.mjs. Keep the red commit's tests byte-for-byte. Leave unrelated routes, docs, mock, client, migrations, seeds, and teammates' code alone.
- Run the complete applications HTTP test file and full server suite against isolated PostgreSQL 17, with enough connections for concurrent test files. Run syntax checks and git diff --check. Report exact commands, counts, exits and limitations. Leave changes unstaged. Do not commit, push, switch branches, or create a worktree.
```

### Authorized CV downloads implementation

```text
Implement the approved PA4 CV download slice on the existing Trung checkout at 092ef40. Read AGENTS.md and docs/api/04-applications.md. The committed server/test/uploads.test.mjs is the red checkpoint: nine requests reached the missing route (404 ROUTE_NOT_FOUND) after healthy real auth, seed and schedule setup. Keep that test and all other tests unchanged.

Add GET /api/applications/:id/cv. Use the existing authentication, query by exact application ID within the current campaign, and authorize Executive, the owning Applicant (authenticated user ID), or the assigned Interviewer only after confirmation. Reuse isAssignedConfirmedInterviewer from the existing assessments repository. Preserve 401 UNAUTHENTICATED, 403 FORBIDDEN, 404 APPLICATION_NOT_FOUND and the normal shared error shape. Authorize before opening the private file. Serve exact stored bytes as application/pdf with a safe attachment filename from CV metadata, and avoid exposing the storage key or absolute path. Resolve server-owned keys within UPLOAD_DIR, taking into account both nested seed fixture keys and generated UUID keys used by CLI seeds and uploads. Use existing Express header/response support and keep current POST validation, file cleanup and other routes intact. Keep the scope to the applications route and a narrowly scoped CV storage/read module only if needed. No contract, test, seed, schema, client or other-domain edits. Do not create exploit or attack reproduction material.

Run the nine CV HTTP cases and full server test suite against disposable PostgreSQL 17. Report exact commands, counts, exits, observed behavior and limitations, including whether a separate default-suite rerun was needed. Run node --check and git diff --check. Leave the implementation unstaged. Do not commit, push, switch branches, create a worktree, or change PR #37.
```

### C11 results and notifications implementation

```text
Implement the approved PA4 C11/R8 Express results and notifications slice on the existing Trung checkout at d43d3c7. Read AGENTS.md, docs/api/08-results.md and the committed server/test/results.test.mjs. All eight red cases reached missing C11 routes after real scheduling and assessment setup. Keep every existing test byte-for-byte. Do not stage, commit, push, switch branches, create a worktree or merge/edit PR #38.

Implement Executive GET /api/results, PUT /api/results/:id and POST /api/applications/:id/result/publish, plus Applicant GET /api/notifications. Follow all contract field shapes, roles, ID matching, validation and errors. Use the existing assessment/confirmed-interview repository and the established campaign transaction/lock. Eligibility order for known records is shortlist, confirmed assignment, submitted assessment. GET results is empty before confirmation and includes confirmed shortlisted rows awaiting an assessment, with null decision/publication when appropriate. A CV-rejected record cannot be assigned a final Fail. An eligible record without a saved draft cannot publish. Published decisions are immutable. Use the persisted demo clock. Successful publication exposes the result and one stable owner notification together, including under concurrent retries; a second applicant sees neither. A single persisted outcome with publication timestamp and owner-scoped derived notification is acceptable if it meets the contract. No batch publish.

Persist with an ordered PostgreSQL migration and register any new marking-owned table in server/db/reset-demo.mjs so seed resets work. Keep names and ownership constrained and use parameterized queries. Surface published decisions in existing authorized application list and detail projections without exposing drafts, assessment internals, storage keys or notes to Applicants. Reuse the established confirmed-interview projection helper if needed to preserve the documented confirmed interview in applicant application views; do not otherwise change scheduling, CV, setup, submission or screening behavior. Keep edits to the C11 runtime, schema/reset, domain registry and needed projection integration. Leave docs, mock, client, other features and tests alone.

Run focused server/test/results.test.mjs and the full server suite on disposable PostgreSQL 17. Record actual outcomes including concurrency, repeat and privacy. Run syntax and git diff --check, and report exact scope, commands, exits and any verification limits. Return implementation unstaged for Lead review.
```

### S5 CV filename metadata implementation

```text
Implement the approved PA4 S5 CV filename metadata fix on the existing Trung checkout at 1813650. Read AGENTS.md and docs/api/04-applications.md. The committed S5 HTTP test establishes a passing plain PDF control and two 400 cv.name failures for harmless folder-qualified labels, one with each separator. Keep every test byte-for-byte.

Make the smallest production change in server/src/services/application-submission.mjs. Interpret both separators in incoming cv.name as metadata separators, keep only the last component as the public PDF name, and perform filename checks on that value while retaining the existing 120-character bound on the submitted label, the PDF suffix, valid Unicode, and rejection of control characters across the entire label. Preserve the canonical base64, media type, signature, size, and other validation. Keep UUID storage generation and private file authorization unchanged. Never use submitted name components for file I/O. Preserve the existing HTTP fields, statuses for other validations, R3 duplicate/phase order, and normal PDF upload/download behavior. This is a narrow normalization within the existing cv.name request/response shape; leave contracts, docs and client unchanged in this pass. Do not create exploit or attack reproduction material.

Run the focused S5 test, full applications and uploads HTTP tests, and if practical the full server suite on isolated PostgreSQL 17. Record actual commands, status codes, counts, exits and limits. Run syntax and git diff --check, and return the exact diff unstaged for Lead review. Do not commit, stage, push, switch branches, or create a worktree.
```

### Application and result validation follow-up

```text
Implement the three approved PA4 validation fixes on the existing Trung checkout at 3f9bde1. The contract-only commit is 9dcbe3a. The next commit contains only the executable red regressions. Baseline is pa4 at 3ff76cd, which already contains the latest merged PR #41. Read AGENTS.md and the current 04/08 contracts. The working tree already has Trung's unrelated in-progress docs (AI-LOG.md, brief.md, checks/pa4/c11-test-cases.md). Preserve those bytes as well as every committed test and contract.

1. In server/src/routes/applications.mjs, after resolving the published campaign, return shared 400 VALIDATION_ERROR with error.fields.positionId for missing, non-string or blank positionId. A well-formed ID absent from this campaign still yields 404 POSITION_NOT_FOUND. Keep matching exact IDs, owner-scoped duplicate lookup and duplicate-before-phase ordering.
2. In server/src/services/application-submission.mjs, interpret the declared file label as display metadata. For a genuine accepted PDF with an ordinary different suffix, normalize the final filename component to a public name ending in .pdf, keeping that name within the existing download metadata limit. Keep separator handling, whole-label Unicode/control checks, the original submitted-label bound, required application/pdf mediaType, canonical base64, validation of actual PDF bytes and the same size limit. Keep server-generated UUID storage and private download behavior. Keep all test fixtures benign and fictional.
3. In server/src/services/results.mjs, for Executive PUT, check application existence before validating decision, and validate decision (Pass or Fail) before eligibility conflicts for a known application. Preserve existing shortlist, confirmation, assessment and published-decision behavior for a valid decision, and keep the publish path's eligibility order. Reuse current campaign lock and avoid a duplicate existence query or routes/schema changes.

Only these three production files may change. Do not edit docs, client, tests, migrations, seed or other owners' work. Run the complete applications, results and uploads HTTP tests and the server suite on isolated PostgreSQL 17. Record actual commands, exits, counts, and exact changed files, including any failures or first runs. Verify syntax and git diff --check. Leave production files unstaged for Lead review. Do not commit, stage, push, merge, switch branches or create a worktree.
```

## PA#4 — Nguyễn Hải Trọng (24127311)

These are the real verbatim prompts dispatched by Trọng in Antigravity (Gemini) for PA#4 (`C4`, `C8–C10`, `R5–R8`, `S1`/`S4`, peer review of Phúc, and release documentation), in chronological order (Vietnam time). If any separate planning or team-sync prompt was sent outside this Antigravity session, paste it directly under the placeholder note at the end rather than reconstructing it.

### December 2, 2026 — Agent Plan: PA#4 execution plan

```text
You are acting as Agent Plan for Nguyễn Hải Trọng (24127311) on ClubFlow PA#4 (Setup, Scheduling, Assessments & Release — C4, C8–C10).

Context & Required Reading: Read 2026-11-30-pa4-team-plan.md, docs/api/README.md, 03-interview-setup.md, 06-schedules.md, 07-assessments.md, existing PA#3 mock/client reference files for interview-setup/scheduling/assessments, AGENTS.md, and FRONTEND.md.

Strict Planning-Only Rules: Do NOT edit, create, or delete any repository files. Do NOT run any git write operations. Respect Gate A (approved contract deltas first) and Gate B (genuine red HTTP tests with English ID-first names and positive controls before implementation).

Deliverable: Produce Trọng's Concrete PA#4 Execution Plan organized into 6 sections: (1) G0 Shared Interface & Database Schema Handshake, (2) Gate A Contract Delta Checklist, (3) Gate B Red-First HTTP Test Plan, (4) Bounded Server Implementation Plan, (5) Cross-Review, Browser Walkthrough & Release Plan, and (6) Immediate Blockers & Questions for Team Sync.
```

### December 2, 2026 — Gate A: Contract deltas (`03`, `06`, `07`)

```text
Execute Gate A (Contract Deltas ONLY) for Nguyễn Hải Trọng (24127311) on branch Trọng, based on the PA#4 execution plan.
Edit ONLY docs/api/03-interview-setup.md, docs/api/06-schedules.md, and docs/api/07-assessments.md. Do NOT create or modify any server/, client/, mock/, tools/, or other docs/api/ files. Do NOT run any git write operations. Preserve all existing method/path pairs, status codes, response field names, and error shapes. Follow the ## PA4 example setup convention used in 05-screening.md and 08-results.md (non-executable text blocks for standalone fresh-seed prerequisites), update POST /api/demo/advance to PA#4 persisted PostgreSQL demo clock semantics, document confirm and assessment error precedence and explicit S4 internalNote omission, and add dated ## Changes entries. Verify with git status --short and git diff --stat.
```

### December 2, 2026 — Gate B: Red-first HTTP tests (`R5–R8`, `S1`, `S4`)

```text
Execute Gate B (Red-First HTTP Tests ONLY) for Nguyễn Hải Trọng (24127311) on branch Trọng.
Create ONLY server/test/interview-setup.test.mjs, server/test/scheduling.test.mjs, server/test/assessments.test.mjs, and checks/pa4/trong/red.md. Do NOT create or modify any server/src/, server/db/, docs/api/, client/, mock/, or teammates' test files. Do NOT run any git write operations. Use Phúc's withHttpApp/startHttpApp harness, English ID-first test names with positive controls inside the same test, zero .skip/.only/todo, and complete HTTP + DB-state assertions against migrations 030–032 ordered so the red run fails cleanly on unimplemented HTTP behavior. Run npm --prefix server test, verify all existing Phúc/Trung tests pass and all new tests fail cleanly, record exact output in checks/pa4/trong/red.md, and verify git status --short.
```

### December 2, 2026 — Step 3: Bounded server implementation

```text
Execute Step 3 (Bounded Server Implementation) for Nguyễn Hải Trọng (24127311) on branch Trọng to satisfy all committed Gate A contracts (03-interview-setup.md, 06-schedules.md, 07-assessments.md) and make all committed Gate B red HTTP tests pass.
Do NOT modify server/test/, docs/api/, mock/, tools/, client/, or teammates' routes/services/migrations. Never weaken any test assertion. Do NOT run any git write operations. Enforce parameterized $1..$n SQL, never select applications.internal_note in scheduling or interviewer queries, enforce Executive/Interviewer roles, and wrap every mutating route in withCampaignTransaction(pool, ...).
Create migrations 030–032, server/db/demo-interview-setup.mjs, server/src/{repositories,services,routes}/{interview-setup,scheduling,assessments}.mjs, and wire server/src/domains.mjs. Verify npm --prefix server test passes with 0 failures/skips, git diff -- server/test docs/api mock is empty, and summarize any edge case caught for AI-LOG.md.
```

### December 2, 2026 — Independent verification, review packet & `BACKEND.md` contribution

```text
Run independent PA#4 verification for Nguyễn Hải Trọng (24127311)'s completed slice (03-interview-setup.md, 06-schedules.md, 07-assessments.md, R5–R8, S1/S4) and assemble my review packet and BACKEND.md contribution.
Do NOT edit server/src/, server/db/, server/test/, docs/api/, mock/, tools/, or client/. Do NOT run any git write operations. Never print or save real secrets.
Run npm --prefix server test, verify original red assertions were not weakened, run twice-seed idempotency on a clean run DB, and run stop -> fresh seed -> start isolated contract-check.mjs replays for 03-interview-setup.md, 06-schedules.md, and 07-assessments.md saving JSON under checks/pa4/trong/. Write checks/pa4/trong/review.md, checks/pa4/trong/backend-contribution.md, and a truthful ## PA#4 AI-LOG.md draft.
```

### December 2, 2026 — Independent read-only peer review of Phúc (`24127107`)

```text
Perform an independent read-only peer review of Phúc (24127107)'s PA#4 slice (platform, PostgreSQL migrations/seed, JWT/auth, campaigns C1–C3, demo clock, R1/S1/S2/S3/S4, and client 401 recovery) on branch Trọng, and write my findings to checks/pa4/trong/review-phuc.md.
Do NOT edit any source code, tests, contracts, or Phúc's check files. Only create checks/pa4/trong/review-phuc.md. Do NOT run any git write operations. Never print or write real secrets. Check lockfile install scripts, S1–S4 security, R1/clock/lock protocol, red-test history integrity (dd31c85..HEAD), run Phúc's focused test files, and clearly distinguish observed checks from inspected browser evidence.
```

### December 5, 2026 — Commit 1: Executable standalone setup blocks in `06` and `07`

```text
Execute Commit 1 (Contract Updates ONLY) for Nguyễn Hải Trọng (24127311).
Edit ONLY docs/api/06-schedules.md and docs/api/07-assessments.md. Do NOT edit any server/, client/, mock/, tools/, or other docs/api/ files. Do NOT run any git write operations.
Replace the non-executable text setup blocks at the top of 06-schedules.md (shortlist A01/A02, reject A03) and 07-assessments.md (screen A01–A03, generate, assign A02 to U-COMMS/R202/09:20, save, advance to Closed, confirm) with real executable http request/response pairs on a fresh PA#4 seed, add dated ## Changes entries, and verify with isolated fresh-seed contract-check.mjs --only replays.
```

### December 5, 2026 — Commit 2: Red test for empty `PUT /api/schedule/assignments/:id`

```text
Execute Commit 2 (Red Test ONLY) for the assignmentErrors fix in server/test/scheduling.test.mjs.
Edit ONLY server/test/scheduling.test.mjs (and append the observed red run to checks/pa4/trong/red.md if appropriate). Do NOT edit server/src/, docs/api/, or any other file. Do NOT run any git write operations.
Add an English ID-first test (R6 empty assignment payload returns all required field errors) with a positive control, sending PUT /api/schedule/assignments/A01 with {} as Executive and asserting 400 VALIDATION_ERROR with all three keys (startsAt, interviewerId, roomId) in error.fields. Run npm --prefix server test and report the exact failing assertion output.
```

### December 5, 2026 — Commit 3: Bounded `assignmentErrors` fix in `scheduling.mjs`

```text
Execute Commit 3 (Bounded Fix ONLY) for assignmentErrors in scheduling.mjs.
Edit ONLY server/src/services/scheduling.mjs. Do NOT edit server/test/, docs/api/, or any other file. Do NOT run any git write operations.
Remove the early return fields; when startsAt is missing/invalid so interviewerId and roomId are always validated and returned in error.fields together, computing endsAt and window bounds only when startsAt is valid. Run npm --prefix server test, verify git diff -- server/test docs/api is empty, and summarize the diff and test counts.
```

### December 5, 2026 — Commit 4: Documentation & evidence updates

```text
Execute Commit 4 (Documentation & Evidence Updates) for Nguyễn Hải Trọng (24127311).
Edit ONLY AGENTS.md, checks/pa4/trong/backend-contribution.md, AI-LOG.md, and brief.md. Do NOT edit server/, client/, docs/api/, mock/, or teammates' files. Do NOT run any git write operations. Never print or save real secrets.
Add the explicit Server Never List (4 PA#4 rubric p.10 items) to AGENTS.md, convert R5–R8 in checks/pa4/trong/backend-contribution.md to concrete executable http request/response pairs, update AI-LOG.md with Trọng's PA#4 log including the honest b5534ef/e2c4197 commit-order caveat, and append Trọng's ordered PA#4 prompts to brief.md without fabricating missing text.
```

*(Provenance note: The ten prompt blocks above condense only repetitive formatting headers from Trọng's actual Antigravity session on December 2 and December 5, 2026 while preserving the real instructions and constraints verbatim. If Trọng sent any additional PA#4 prompt in a separate chat session—such as initial Dec 1 team-sync or release-checklist prompts—paste it verbatim here before finalizing the submission.)*

### December 5, 2026 — Stage 2: Integrated verification, browser walkthrough & PA#4 release documentation

```text
Complete Stage 2 (Integrated Verification, Browser Walkthrough & PA#4 Release Documentation) for Nguyễn Hải Trọng (24127311) on the latest merged PA#4 branch so the full PA#4 submission is ready for Trung's final review.
Do NOT edit docs/api/, tools/contract-check.mjs, server/test/, mock/, or teammates' source/evidence files. Do NOT run any git write operations. Zero secrets and zero fabricated PASS claims.
Phase 1: Record branch/HEAD, run npm --prefix server test, run twice-seed idempotency, run isolated fresh-seed contract replays (01–08) and separate aggregate replay saving JSON under checks/pa4/release/.
Phase 2: Rebuild client/dist/, run default-seed C1–C11 walkthrough against real Express with external network blocked (including C8/C9 Unassigned reason, Conflict pair, confirm blocking applicationIds, read-only lock, C10 early 409 and 403, C11 results/notifications), verify restart-without-seed persistence (including uploaded A04 PDF bytes), check 360/768/1280px, save checks/pa4/release/browser-walkthrough.md and screenshots/pa4/.
Phase 3: Verify BACKEND.md, audit all checks/pa4/ evidence and AGENTS.md, rewrite SELF_ASSESSMENT_REPORT.md for all 10 PA#4 rubric criteria with verified clickable links and honest Not done items, and update AI-LOG.md and brief.md.
Phase 4: Return a 10-criterion readiness table, exact test/contract/browser results, and git status --short / git diff --stat for review before committing.
```

## PA5 — Phúc’s local gates and handoff

The supplied request repeated the same three sections. The quoted prompt below records them once, with the Markdown transport escapes removed.

> ## Local-only workflow and commit authorization
>
> These instructions take precedence over any earlier instruction to push, publish a branch, trigger GitHub Actions, or collect new CI runs.
>
> You may fetch from GitHub and update local pa4 from origin/pa4 with git pull --ff-only. After that, do all implementation, staging, committing, and testing locally. I authorize local commits for Phúc's approved PA5 scope. Preserve my existing files and commits. Stage only the files you changed for this task, and use my configured Git identity.
>
> Do not push any refs, publish branches, open or update PRs, trigger GitHub Actions, or create or move the final tag. I will review the local work and push it myself.
>
> ## Create reviewable local commits
>
> - Preserve existing PA5 commits and work on the local member branch.
> - Create focused commits for formatter setup, ESLint, the test runner, CI wiring, and evidence and handoff documentation. Keep any approved bulk formatting in its own commit. Adapt this split to the work that already exists and skip empty commits.
> - Before each commit, inspect the staged diff and run the relevant checks. Where a PA4 behavior change is in scope, follow AGENTS.md and commit the failing regression before the implementation.
> - Once the three gates pass, use separate local evidence branches for deliberate formatter, lint, and test failures. On each branch, commit the targeted failing state, record the actual command, output, and nonzero exit, then commit the correction and verify it passes. Keep deliberate failures out of the implementation branch.
> - Return to the implementation branch and run all three gates there. Use the isolated PostgreSQL 17 test database for the PA4 HTTP suite.
>
> ## Hand back the work for my review
>
> Report the implementation branch, its base and HEAD SHAs, and the local commits in review order. Give me the red and green SHAs and local results for each gate. Prepare the exact commands I can run after review to publish each red SHA first, wait for the Actions result, and then publish its green correction to the same branch. Do not execute those commands.
>
> Complete Phúc's HARNESS handoff for Trọng with verified local results. Mark new GitHub Actions runs, the screenshot that depends on those runs, and final-tag verification as pending where applicable.

### Phúc’s backend review follow-up

> đây là nhận xét của nhóm, hãy kiểm tra các lỗi được đề cập trong phần của tôi và sửa các lỗi đó,

The attached team review identified the `loadConfig()` startup issue with an existing `server/.env`, requested the original `auth.test.mjs` from `dd31c85`, and requested the PR #42 S5 alignment, the S3 token placeholder, standalone HTTP setup for R1, R5–R8 and S4, and an updated `BACKEND.md` status.

### Phúc’s PA4 merge conflict resolution

> hãy fix các conflict để tôi có thẻ merge với pa4

The attached GitHub capture listed four conflicts in PR #49. The user retained responsibility for pushing the local `Phúc` branch and merging the PR.
