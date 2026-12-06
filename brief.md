# ClubFlow Prompt Brief (`brief.md`)

This PA#4 prompt brief replaces the PA#3 brief (preserved in Git history at `6c27314`).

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

### December 5, 2026 — Phúc’s local formatter, lint and test gates

Recorded from Phúc’s December 5 local formatter, ESLint, and combined test-gate setup that entered PR #49. The supplied request repeated the same three sections. The quoted prompt below records them once, with the Markdown transport escapes removed.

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

### December 5, 2026 — S5 CV media type normalization (PR #48)

```text
Implement the approved ClubFlow PA4 S5 MIME metadata fix in the existing Trung checkout at 072c14d. The contract is committed at a8c3271 and the executable regression at 072c14d. It reached real HTTP 400 VALIDATION_ERROR with fields ["cv.mediaType"] instead of 201 after successful setup, using a genuine fictional PDF and application/octet-stream.

Modify only server/src/services/application-submission.mjs. Treat the incoming cv.mediaType as advisory, including when omitted, and normalize every accepted CV's persisted MIME type and response metadata to application/pdf. Preserve canonical base64, decoded size and PDF signature checks, filename normalization, private generated storage, authorization, duplicate-before-phase ordering and all other behavior. Keep committed tests and contracts byte-for-byte. Use only the existing benign PDF fixture and normal API traffic. Run the focused S5 test and applications/uploads HTTP suite with isolated PostgreSQL 17 and report exact results. An isolated full server suite is welcome if feasible. Do not stage, commit, push, open a PR, switch branches, create a worktree, edit AI-LOG.md or modify teammates' files.

Separately, do a brief read-only check of the 05/08 standalone replay proposal against the official checker and PR #45 evidence. Report whether any simple change can make stock --only and the aggregate both pass without repeating setup or weakening lifecycle guards. Do not change 05/08 in this pass. Report the final file list and leave the implementation unstaged for Lead review.
```

### December 5, 2026 — Standalone contract replay for screening and results (PR #50)

Codex implemented and verified this change directly in the main chat. Agent Code's earlier assignment was limited to a read-only review of the 05/08 replay proposal (included in the PR #48 prompt above).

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

## PA5 — Phúc’s CI evidence closeout

The following request applies to the three action items in the team screenshot. They cover publishing the three red/green Actions pairs, capturing the Actions history, and coordinating a fresh run once the team approves `final`.

```text
hãy hoàn thành 3 task này, sau đó tổng hợp hết những thứ cần nộp theo yêu cầu của 3 task  (ảnh minh chứng, commit,) vào  folder C:\Users\Legion\Documents\javascript\wad-project>  để tôi push lên branch pa5
```

## PA5 — Hoàng Quang Trung (24127576)

### Prompt 1 — PA5 final polish (`a841a37`, `d4e1c15`)

```text
Finalize the remaining ClubFlow PA5 polish items on branch `pa5` (starting from `origin/pa5` at `25e8c18`) for Hoàng Quang Trung (24127576), keeping `server/`, `client/src/`, `mock/`, `docs/api/`, `tools/`, and all tests untouched.

Branch & Git safety:
- Fetch `origin`, checkout `pa5`, and fast-forward local `pa5` to `origin/pa5` (`25e8c18`). Do NOT push, merge to `main`, create `git tag final`, or package a ZIP yet.
- Anchor the six published CI probe commits inside `.git/refs/evidence/` (not as branches or tags, so `git branch` and `git tag` stay clean) so `git show` works offline for every SHA named in `HARNESS.md`:
  - `git update-ref refs/evidence/pa5-format 96f4be3`
  - `git update-ref refs/evidence/pa5-lint f979b65`
  - `git update-ref refs/evidence/pa5-test a277fc6`

Commit 1 — Focused `AGENTS.md` PA5 update (separate commit for clean harness history):
- Edit ONLY `AGENTS.md`.
- Add a concise `## PA#5 Harness & Final Build` section at the top listing the exact three root gate commands mirrored verbatim from `HARNESS.md` (`npm run format:check`, `npm run lint`, `npm run test:all`) and stating that `.github/workflows/ci.yml` runs the same three commands on every push.
- Ensure the Never List explicitly includes both PA5 rubric prohibitions alongside the existing four `Server Never List` rules:
  - Never change the database schema outside an ordered migration in `server/db/migrations/`.
  - Never put a real student's CV or personal data in a prompt, test, or seed data.
- Condense the verbose legacy `## PA#2 Static Prototype` section into a crisp preservation summary (retaining all key PA2/PA3/PA4 invariants) so the entire `AGENTS.md` reads cleanly in under two minutes (~450–650 words total).
- Commit with a clear message (e.g. `docs(pa5): tighten AGENTS.md and mirror root gate commands and never list`) and record its exact short SHA for `HARNESS.md §4`.

Commit 2 — Root `.env.example`, PA4 doc sync, `AI-LOG.md` heading alignment, `HARNESS.md`, and `SELF_ASSESSMENT_REPORT.md`:
1. Root `.env.example`: replace the stale legacy Prisma/SQLite lines (`DATABASE_URL="file:./dev.db"`, `API_PORT=3001`, `WEB_ORIGIN=http://localhost:5173`) with the actual ClubFlow/gate environment variable names without values. Leave `server/.env.example` completely unchanged.
2. Sync the two minor PA4 release doc fixes from `origin/pa4` (`95917fd`) into `BACKEND.md` (`## Not done`, lines 1230–1234) and `checks/pa4/trung-review-closeout.md` (line 38 `#pa4-example-setup` anchors) so the PA5/PA6 final build matches the submitted PA4 documentation. Keep `BACKEND.md` Prettier-clean.
3. In `AI-LOG.md`: preserve lines 1–733 (`origin/pa2`, `origin/pa3`, and `f437e82` prefixes) strictly byte-for-byte unchanged. Move the `## PA#5` heading from line 773 up to line 735 (immediately after line 733), remove the duplicate `## PA#5` line at 773, and append one concise final PA5 entry at the bottom of `AI-LOG.md` documenting these two commits.
4. In `HARNESS.md`: add the new Commit 1 (`AGENTS.md`) row to `§4`, update `§6` (Secret & credential hygiene row), and update the `AI-LOG.md` line citations in `§6`.
5. In `SELF_ASSESSMENT_REPORT.md`: update the self-assessed total from `90 / 100` to `91 / 100` and the ZIP filename to `24127107-24127311-24127576_91.zip`.
```

### Prompt 2 — Final cross-document consistency

```text
Resolve the final cross-document consistency items on branch `pa5` (currently at `d4e1c15`) for Hoàng Quang Trung (24127576), keeping `server/`, `client/src/`, `mock/`, `docs/api/`, `tools/`, and all tests untouched.

Workspace & Git hygiene:
- Stay on branch `pa5` (`d4e1c15`). Delete the already-merged local temporary branch `codex/pa5-trung-dossier` (`git branch -d codex/pa5-trung-dossier`) while keeping `refs/evidence/pa5-format`, `refs/evidence/pa5-lint`, and `refs/evidence/pa5-test` intact.
- Use author `Hoàng Quang Trung <24127576@student.hcmus.edu.vn>` when committing. Do NOT push, merge to `main`, or create `git tag final` yet.

Documentation alignment scope:
1. `README.md`: Replace the outdated November 6 scaffold instructions with a concise, accurate overview of the ClubFlow Final Build across PA#2–PA#5.
2. `FRONTEND.md` (line 102): Fix the broken anchor `SELF_ASSESSMENT_REPORT.md#5-remaining-checks-and-limitations` by linking to `[PA#3 verification summary](checks/pa3/README.md)` and noting that the PA#3 self-assessment report is preserved in Git at `6c27314:SELF_ASSESSMENT_REPORT.md`. Keep `FRONTEND.md` formatted with Prettier so `npm run format:check` exits 0.
3. `HARNESS.md` & `SELF_ASSESSMENT_REPORT.md`: update `AGENTS.md (Server Never List)` to `AGENTS.md (Never List)` in `HARNESS.md` line 165, and document `.git/refs/evidence/` offline resolution for the six CI probe commits in `HARNESS.md` line 58 and `SELF_ASSESSMENT_REPORT.md` line 22.
4. `brief.md` & `AI-LOG.md`: append `## PA5 — Hoàng Quang Trung (24127576)` to `brief.md`, preserve `AI-LOG.md` lines 1–733 byte-for-byte unchanged, verify all line-number citations in `HARNESS.md`, and append a brief dated note at the bottom of `AI-LOG.md`.
```

### Prompt 3 — Fresh-copy `checks/gates-final.txt` verification (`pa5`)

```text
Generate and verify the required `checks/gates-final.txt` transcript from a clean fresh copy on branch `pa5` (currently at `49b0c10`) for Hoàng Quang Trung (24127576), leaving the branch ready for human `git tag final` and ZIP packaging.

Constraints & safety:
- Do NOT touch `server/`, `client/src/`, `mock/`, `docs/api/`, `tools/`, `AGENTS.md`, `.env.example`, or any test files.
- Preserve `AI-LOG.md` lines 1–733 (`origin/pa2`, `origin/pa3`, and `f437e82` prefixes) strictly byte-for-byte unchanged, and keep `refs/evidence/pa5-format`, `refs/evidence/pa5-lint`, and `refs/evidence/pa5-test` intact.
- Do NOT run `git tag final`, `git push`, or `git merge` (reserved for human execution per `HARNESS.md §6`). Use author `Hoàng Quang Trung <24127576@student.hcmus.edu.vn>` when committing.

Steps to execute:
1. Provision a disposable local PostgreSQL 17 cluster using the installed `C:\Program Files\PostgreSQL\17\bin` binaries (`initdb`, `pg_ctl`, `createdb`) in a temporary directory outside the repository (not inside tracked paths), bound to `127.0.0.1` on an unused high port with an empty test database `clubflow_pa5_test` whose role can create schemas. Always stop and remove this temporary cluster and temp directories in cleanup after verification finishes.
2. Export a clean fresh copy of the current `pa5` tree into a separate temporary folder outside the repository (no `node_modules/`, no `.env`, no `.local/`). Inside that fresh copy, with `TEST_DATABASE_URL` exported to the disposable PostgreSQL 17 `clubflow_pa5_test` database, follow `HARNESS.md §3 (How to run them)` verbatim:
   - `npm ci --ignore-scripts`
   - `npm --prefix client ci --ignore-scripts`
   - `npm --prefix server ci --ignore-scripts`
   - `npm run format:check`
   - `npm run lint`
   - `npm run test:all`
   Confirm all six commands exit `0` (`28/28` client, `3/3` mock, `77/77` PA#4 server tests, zero skips).
3. Write the unmodified command transcript (OS/Node/npm/PostgreSQL versions, each command run, its full stdout/stderr, and its exit code — without hardcoding a pre-commit SHA that would drift on commit) to `checks/gates-final.txt` in the repository. Ensure no local secret or credential is written into `checks/gates-final.txt` (redact or use placeholder user/port if printing `TEST_DATABASE_URL`).
4. Align the two references to `checks/gates-final.txt` in `HARNESS.md` line 61 and `SELF_ASSESSMENT_REPORT.md`, append this prompt verbatim under Trung's `## PA5` section in `brief.md`, and append one concise dated PA5 entry at the end of `AI-LOG.md`.
5. Re-run `npm run format:check`, `npm run lint`, `git diff --check`, and `npm --prefix client run build` (so `client/dist/` is fresh on disk), verify `AI-LOG.md` lines 1–733 still match `f437e82:AI-LOG.md` byte-for-byte, and verify zero broken links/anchors across all root Markdown files.
6. Commit the changes cleanly on `pa5` under `Hoàng Quang Trung <24127576@student.hcmus.edu.vn>`. Then export one more fresh copy of that committed `HEAD` into a clean temp folder and re-run `npm run format:check`, `npm run lint`, and `npm run test:all` against the disposable PostgreSQL 17 DB before shutting PostgreSQL down, confirming the committed tree (which will become `final`) passes identically. Clean up all temporary directories and stop the disposable PostgreSQL process. Report the final commit SHA, test counts, and confirm `git status -sb` is clean so the user can run `git tag final`.
```
