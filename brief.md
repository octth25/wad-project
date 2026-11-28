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

### November 28, 2026 — Phúc's release verification and peer review

```text
đây là phần phân công tiếp theo của nhóm tôi, hãy làm phần của phúc
```

The attached team table assigned Phúc the FRONTEND.md update and full-flow evidence, the demo account and route checks, the original checker on the default seed, and peer review of Trọng's C4 and C8–C10 work.
