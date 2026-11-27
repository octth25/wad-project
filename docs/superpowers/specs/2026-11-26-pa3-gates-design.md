# ClubFlow PA#3 foundation design

## Architecture decision

Use a standalone React and Vite application in `client/` with JavaScript, BrowserRouter and bundled plain CSS. Use a separate dependency-free Node HTTP server for the mock. Each resource owns its contract and its route handlers and shares one in-memory state per process. This keeps the team working in parallel and gives PA#4 a stable HTTP interface for Express.

A browser-only mock would split state across roles and fail to exercise HTTP. Reusing the existing Express and Prisma scaffold would make a database and unrelated migration work prerequisites for PA#3. A single unstructured handler would turn contract and mock changes into a shared-file bottleneck.

## Dataset and demo clock

The single club is SAB and the single campaign is SAB Recruitment 2026. Dates remain October 15 through October 30, 2026, with interviews on November 5. Dates and local times use Asia/Ho_Chi_Minh (UTC+07:00). The seed is published and open on October 16 at 10:00, so direct URLs can show A01 (Content) and A02 (Communications) immediately. Both belong to Student A. A third position, Events, accepts a new application. A01 and A02 have separate decisions and schedule rows. The seed includes two distinct interviewers, two rooms, and consecutive 20-minute slots. Availability selections reference immutable club window IDs. A generated interview must fit wholly inside the selected window for the applicant, interviewer and room. Changing the common duration leaves those window IDs intact.

The default seed stays published so direct A01 and A02 URLs and the contract checker have their fixtures. The optional `MOCK_SCENARIO=first-run` starts without a published campaign, draft or applications. It keeps the same campaign identity, virtual clock, club, account and room catalogs and interview date. Choose this scenario once before the end-to-end demo. Creating a draft and publishing it expose the real campaign, and submitting two applications creates A01 and A02 without resetting the mock. Starting every run with no campaign would make the direct-route checks impossible, while only editing the default seed would miss first publication in C3.

In either scenario, Save creates the working copy and Preview reads it. Publishing preserves submitted records and their position identities. Visitors see only the published version. Campaign edits cannot remove or move positions with submitted records or place existing submissions outside the revised application window. After applications close, the published application dates cannot be changed.

The mock-only demo clock advances to the next eligible phase through an authenticated Executive control. From the open phase it moves to 00:00 on the day after the closing date. After confirmation it moves to 00:00 on the day after the interview date. There is no rollback or replacement of data during this flow. Initial dates and IDs come from JSON seed files. Restart resets all in-memory mutations. There is no reset endpoint, and fresh example runs use a new process. The clock, fixture accounts and stable restart-safe tokens are local mock design decisions.

## API and state

The authoritative contract lives in `docs/api/`. Use stable string IDs, shared error envelope, role checks on protected routes, ownership checks on private records, and separate campaign publication, application screening, schedule and final-result states. Draft assignment changes are private to executives. A confirmed schedule locks campaign configuration, screening and schedule writes. Assessments and independently drafted/published final results remain available after confirmation, once the interview has elapsed.

Implement qualification, mutual availability and room availability checks, deterministic first-fit draft generation, and half-open intervals for overlap checks. Same applicant, interviewer or room cannot overlap across confirmed interviews. A qualification, schedule setting or shortlist change marks the draft unsaved. On read and confirmation, derive rows and conflicts against the current shortlist and constraints. Invalidated assignments become unassigned. Candidate data returned to interviewers is scoped to their confirmed assignments. Applicant projections omit internal notes and unpublished content.

## Client integration

Use one auth context and `useAuth()` with a tab-scoped session and session rehydration from `GET /api/auth/me`. `request(path, options)` accepts relative `/api/...` paths and options `{method, body, signal, responseType}`, attaches the token and exposes status, code, message and field errors. Feature modules export `routes` as an array of `{path, Component, roles}` and keep feature CSS and domain API functions scoped to their own modules. Mock resource modules export `routes` as arrays of `{method, path, roles, handler}`. A handler receives `{state, user, params, query, body}` and returns an HTTP response descriptor. Serve and preview with a same-origin Vite proxy to port 3001. The route matrix is in `FRONTEND.md`. Gate work ends at the HTTP boundary.

## Evidence and ownership

The branch publishes an implementation baseline for team review. Record actual team sign-off when it occurs. The original course checker and its README were supplied in the checkout by Phúc and copied unchanged to `tools/`. Run the checker in document order on a fresh normal server. Supplement it with runtime tests for schedule guards, privacy, lifecycle changes and all four mock modes.
