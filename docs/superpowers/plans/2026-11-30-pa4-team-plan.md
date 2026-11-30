# ClubFlow PA#4 — Team Implementation and Cross-Review Plan

**Goal:** Replace the PA3 mock with an Express API in `server/`, backed by a persistent database, and demonstrate the existing C1–C11 React flow with server-enforced R1–R8 and S1–S5.

**Architecture:** Keep the existing HTTP resource boundaries and relative `/api` client calls. Each member owns a vertical contract/test/server slice; Phúc provides shared configuration, authentication, database and HTTP-test composition. Approved contract changes and committed red HTTP tests precede the implementation that satisfies them. Integrate early and cross-review each slice before release.

**Proposed tech stack:** Node 22; Express; PostgreSQL 17 through `DATABASE_URL`; parameterized `pg` queries; Node `crypto.scrypt` password hashes; `jsonwebtoken` with explicit algorithm verification; `node:test` and real HTTP requests; local private CV storage in `UPLOAD_DIR`. Verify installation with `npm ci --ignore-scripts` before adopting dependencies. This is a proposal for Lead/team approval, not an observed backend implementation. The existing client requires a compatible build runtime (its documented Node 22 minimum is 22.12).

**Sources:** [Drive starting plan](https://docs.google.com/document/d/1HQPRXss7ObI3cakcbWhL7kCOl5c7JwcEGLOLiRXW0gI/edit); `C:/Users/Admin/Downloads/PA4-rubric-express-back-end.pdf` (especially pp. 1–10 and 12); `C:/Users/Admin/Downloads/ClubFlow-final-project-brief.pdf` (§§2–4, 6); the supplied `contract-check-README.md` and `contract-check.mjs` in Downloads; `docs/superpowers/plans/2026-11-25-pa3-team-plan.md`; `docs/superpowers/specs/2026-11-26-pa3-gates-design.md`; current `docs/api/`, `FRONTEND.md`, relevant mock and client source. The PA4 rubric is this milestone's brief; the product brief governs domain behavior. The supplied Downloads product brief is the newer wording inspected for this plan; do not silently replace the repository PDF.

**Date and deadline:** 30 November 2026; due Monday, **7 December 2026 at 22:00, Asia/Saigon**. Internal dates below are proposed team checkpoints.

**Status:** Planning only, pending Lead review. Checkboxes describe future work. No Express, database, HTTP test, checker, browser or clean-ZIP acceptance run was performed while writing this plan. No new product-owner clarification was obtained.

## 1. Verified baseline and scope

- Observed checkout: `Trung`, HEAD `6c2731435aa61fda8003320471a6a0dfb162958e` (`6c27314`). Existing PA3 client, mock, eight resource contracts and shared API index are present; the index lists 30 method/path pairs. No `server/` backend or `server/test/` was present in the inspected baseline. This source inspection is not proof that the PA3 app or checks pass today.
- Lead already has unstaged changes in `docs/api/04-applications.md` and `docs/api/README.md`. They draft the R3 correction below; an unstaged draft is not an approved/committed contract. Preserve those bytes and do not stage them as part of this planning task.
- Before this plan, SHA-256 was `177E4ACF69544E2259D4D1BB585BE74A2CEF757F77EB0905D214561052CE64A1` for Applications and `DE48FAACE7879271A35402E538A390A9C3D1009BD921B5ACA19346ADD1BEB437` for the API README. Recheck preservation at handoff.
- Keep root PA2 HTML/CSS and `apps/web`, `apps/api` intact. Build the graded Express service in **`server/`**, not the old scaffold. PA3 `mock/` may remain for development but is not PA4's graded API. Four mock response modes are not an Express requirement.
- Existing roles are `Executive`, `Applicant`, `Interviewer`; errors are `{error:{code,message,fields,...resourceDetails}}`, with dotted field paths. Preserve real response shapes; do not revive earlier G0 proposals for `data/meta`, lowercase roles or `error.details`.
- Existing C11 contract restricts final outcomes to Shortlisted applications with confirmed interviews and submitted assessments. Publication is per application and idempotent; CV-rejected applications retain `Rejected` and receive no final result/notification. This is observed contract behavior, not an independently verified public product-owner ruling. Cite a real ruling only if the team actually relies on one.
- Current authorization is **revise the PA4 and PA5 plans only**, leave it unstaged, do not change branches or other files, and do not commit/push. Future implementation/branch operations require Trung's instruction. The existing `Trung`, `pa3`, `main` restriction supersedes the Drive/older plan's unapproved new branch names. `main` is read for comparison only during this handoff; no worktree.

## 2. Shared decisions and resource-specific dependencies

### G0 — Team/Lead decisions and shared interfaces

| Decision | Proposed choice / required behavior | Owner and closure evidence |
|---|---|---|
| Install and offline runtime | Adopt the stack above only after a lockfile install succeeds with scripts disabled. Record cache/registry access during install separately. After installation, prove startup and tests with external network disabled and the local grading database available. No native/install-engine dependency; PostgreSQL 17 is the marking default, MongoDB 8 is permitted by the rubric but not selected here. | Phúc proposes; all approve; retain dependency/lockfile diff and observed install output. |
| Express composition | Proposed `createApp({pool,config,clock,storage})` in `server/src/app.mjs`; `server/src/index.mjs` loads config, opens the pool and listens on `PORT` on all interfaces. Domain `createRouter({pool,config,clock,storage})` factories receive shared services, not another resource's Express handlers. | Phúc freezes exact interfaces; Trung/Trọng sign off for the slices that consume each interface. |
| Config | One `server/src/config.mjs` reads all environment variables. Proposed `.env.example`: `PORT`, `DATABASE_URL`, `JWT_SECRET`, `UPLOAD_DIR`, `APP_TODAY`, `DEMO_ADVANCE_ENABLED`; add `CORS_ORIGIN` only if CORS is actually needed. Secret values are placeholders; operational defaults such as the demo date must be usable under grading overrides. | Phúc; BACKEND.md documents every variable, paths and defaults; missing JWT secret must stop startup. |
| SQL/schema | Proposed ordered SQL migrations and tables for users, campaign/draft/published data, positions, windows, qualifications, room choices, applications/CV metadata, assignments, assessments, outcomes, notifications and persisted demo clock. Unique applicant/campaign/position, unique interview assessment, unique published notification per application; foreign keys and transaction boundaries. | Each owner supplies schema; Phúc orders migrations/seed; reviewers verify joins and constraints on an empty DB and twice-seeded DB. |
| Error/auth boundary | Preserve `error.fields` and resource extras; central 400/401/403/404/409/500 serializer, no stack. Validate body/path/query before use. JWT verified signature/algorithm/expiry, role from verified claims, no body-driven privilege. | Phúc; all contracts and positive/negative HTTP tests agree. |
| Seed/account IDs | Required aliases: exec, studentA, **studentB**, int-content, int-comms. Keep A01/A02 for studentA. Proposed studentB ID `U-STUDENT-B`, own seeded Content application **A03**; next generated submission **A04**. Keep existing position IDs `content`, `communications`, `events`, windows such as `morning`, rooms R201/R202 and U-CONTENT/U-COMMS unless approved otherwise. | Phúc coordinates; Trung/Trọng verify fixture dependencies. Freeze credentials, exact A01 note text, timestamps, statuses, CV bytes and next-ID state in BACKEND.md and contract changes. |
| Clock/progression | Proposed default `APP_TODAY=2026-10-16`, open under the unchanged Oct 15–30/Nov 5 timeline. Persist monotonic phase progression for the existing Executive `POST /api/demo/advance` under explicit demo config; do not reset it on ordinary startup. No bypass of R7 or terminal reseed mid-walk. | Phúc + Trọng; approve precise config/response semantics and show default seeded marking walk through results plus restart persistence. |
| Upload encoding | Preserve current JSON `cv:{name,mediaType,base64}` compatibility. **Proposal:** add bounded multipart to the same `POST /api/applications` route as a grading-friendly encoding, with field names/availability parsing documented first and identical response/validation policy. No extra upload route without approval. | Trung proposes; Phúc validates body/parser/config compatibility; Lead approves contract changes before parser/server/client work. |
| Cross-resource locks | All mutation paths participate in a shared campaign lock/transaction protocol. Confirmation rechecks current DB state atomically; post-confirm configuration/screening/setup/schedule changes fail 409. Assessment/result writes remain separate and permitted when eligible. | Trọng coordinates with both owners; concurrent edit/confirm and submit/close tests required. |

### G1 — Contract-first gate and known PA3 deltas

- [ ] Lead reviews this plan; team records accepted choices and unresolved items before Agent Code receives implementation prompts. No paragraph here approves its own proposals.
- [ ] Leave the R3-only draft uncommitted during review. Circulate one coordinated G1 review batch covering the shared seed and all affected examples in resources 04–08 plus README. After review and authorization, commit by resource and link each SHA to its consumers. Mark only those dependencies ready. R3 requires `409 APPLICATION_ALREADY_EXISTS` with `error.existingApplicationId` and `error.fields: {}`. A new application returns `201 {application,existing:false}`.
- [ ] Preserve the draft's role/resource validation and duplicate lookup before new-submission window/field checks. A `positionId`-only duplicate request opens the owner's existing record, even after closure, without another CV or mutation. Other positions remain allowed while open. Coordinate the client catch for `ApiError.existingApplicationId`; current ApplyPage expects a successful response with `existing:true` and will need a bounded approved handoff.
- [ ] Proposed G1 fixture: studentB owns seeded A03. studentA’s new Events application is A04. In the post-create screening example list A01–A04 and two distinct applicants. Derive pending counts at each step and explicitly screen every pending row, including A03 and any created A04, before confirmation. Update each affected request, response, list, total and prerequisite in 04–08, with a `## Changes` entry.
- [ ] Add the required nonempty A01 screening note, quote its exact text in BACKEND.md, update Executive examples, and keep it absent from every Applicant/Interviewer projection. The baseline note is empty; it is not adequate evidence for S4 leak tests.
- [ ] Revise each resource file to work independently from the standard PA4 fresh seed, with explicit API prerequisites for missing state and a `## Changes` line. A BACKEND.md check must likewise include its own setup requests. Do not assume file 04 created data needed by 05, or 06 confirmed before 07/08.
- [ ] Document the project limit of **5 MiB (5,242,880 decoded bytes)**, consistent with the course checker’s binary MB units. For every supported encoding prove a valid PDF exactly at the limit succeeds and one extra decoded byte fails without residue. Specify `%PDF-`, filename handling, parser overhead and the documented 400/413 responses. Keep the original checker unchanged.
- [ ] Retain all 30 current method/path pairs or approve/document additions/removals first. Do not change response fields to make implementation convenient. Only approved resource owners edit their contract; shared changes go through Phúc.

## 3. Ownership and deliverables

The file layout below is **proposed for new `server/` code**. Existing contract/client paths are real. No backend file is claimed to exist. Owners may refine internals during G0; agree cross-module exports first. Shared paths have one writer, not simultaneous edits.

### Phúc — 24127107 — Platform, JWT and campaigns (C1–C3)

**Own:** `server/package.json`, `server/package-lock.json`, `server/.env.example`, `server/src/{index,app,config,db}.mjs`, `server/src/middleware/`, `server/src/routes/{auth,campaigns}.mjs`, corresponding `server/src/services/` and repositories, migration/seed orchestrators under `server/db/`, `server/test/helpers/{app,database,fixtures}.mjs`, `server/test/{auth,campaigns,platform}.test.mjs`; `docs/api/README.md`, `01-auth.md`, `02-campaigns.md`; shared client auth/error recovery; gate command input to Trọng and BACKEND.md composition.

- [ ] Establish a runnable app factory, real HTTP harness, empty-test-DB migration/fixture setup and central error handling. Do not implement R/S feature behavior before its red test commit. Helpers/bootstrap need not pretend to be feature acceptance.
- [ ] R1: draft/preview/publish validation preserves a draft on required-field/date/quota failure; public endpoint exposes published data only. Preserve existing position/application relationships during publish.
- [ ] Implement hashed password storage and equal wrong-password/unknown-email answers, signed JWT `exp` <=24h, signature/algorithm/expiry checks on every protected endpoint, role guards, no secret fallback, configured-origin handling or no CORS with proxy.
- [ ] Seed hashes, all five fictional accounts, persistent clock and stable catalogs through owner-provided fixture contributions; seed twice yields the same state. Never seed automatically on `npm start`.
- [ ] Phúc owns protected 401 recovery. Current token restore silently clears the session and active requests surface errors locally. In Chromium against Express, rotate `JWT_SECRET` and exercise both reload/restore and navigation during an active session. Verify stale credentials clear, sign-in explains expiry, and login returns to a safe same-app path. Delay an old-token 401 until after a new login and verify the new session survives. Verify wrong credentials stay on the sign-in form and network/500 errors preserve the session and offer recovery. Record URL, message and observed outcome for each case.
- [ ] Supply verified commands and platform constraints to Trọng, the sole `AGENTS.md` writer. Collect actual prompts in `brief.md`, assemble the run/config/model/accounts/sign-in sections of BACKEND.md and coordinate the clean install/startup rehearsal.

**Primary reviewer: Trọng.** Dependencies: approved shared schema and clock; provide startup/auth/DB harness first so the other owners can run isolated HTTP tests. Campaign/setup/confirmation locks require Trọng's additional review.

### Trung — 24127576 — Applications, CVs, screening and results (C5–C7/C11)

**Own:** `server/src/routes/{applications,screening,results}.mjs`, matching services/repositories, `server/src/storage/cv.mjs`, owned ordered SQL/seed contributions, `server/test/{applications,screening,results,uploads}.test.mjs`; `04-applications.md`, `05-screening.md`, `08-results.md`; bounded approved C5/C6/C7/C11 client changes and checker coordination.

- [ ] R2/R3: validate student information, canonical availability IDs, motivation <=300 words, decoded PDF bytes, open phase, duplicate tuple; derive applicant identity from auth rather than accepting another user's ID. Enforce uniqueness atomically in PostgreSQL, translate races to the same documented 409 with old ID.
- [ ] CV storage: server-generated opaque filename within UPLOAD_DIR outside source/static roots, authorized delivery endpoint with `application/pdf`, no public static upload directory. Check `%PDF-` and byte size, independent of extension/MIME; clean temporary/stored files after validation failure, duplicate, transaction rollback or write error. Names such as `../../index.js` never select a disk target. Persist accepted bytes and metadata through restart.
- [ ] R4: per-application screening/note writes; list/search/filter/sort/pagination/stats and CSV use parameterized queries, allowlisted sort expressions and owner-aware projections. Mutating A01 cannot change A02. Reject malformed scalar/object query values with contract field errors rather than 500.
- [ ] R8 results: consume Trọng's confirmed interview/submitted assessment records; preserve current eligibility-error order, immutable published decisions and idempotent per-application publication. Persist exactly one notification atomically per application, including concurrent repeated publish. Draft results remain private; CV-rejected stays Rejected without final result/notification under the current contract.
- [ ] Implement/verify authorized CV and application projections, not merely hidden client buttons. Supply BACKEND.md R2/R3/R4, result-side R8, upload and ownership requests, including state-building prerequisites.
- [ ] Trung owns C5 duplicate recovery. Current ApplyPage opens existing detail on a successful response only. In real-API Chromium, verify only `409 APPLICATION_ALREADY_EXISTS` with a valid `ApiError.existingApplicationId` opens the owned detail. Missing/malformed ID, other conflicts, field errors and closed new-position submissions stay on the documented error path. Verify a new `201` opens the new record. Check the detail endpoint independently refuses cross-owner access.

**Primary reviewer: Phúc.** Dependencies: Phúc's auth/DB/errors/catalogs; Trọng's windows, confirmed assignments and assessment schema. Trung can implement application/screening tests in parallel; result eligibility waits for the agreed handoff, not an invented local interview fixture in production code.

### Trọng — 24127311 — Setup, schedule, assessment and release (C4/C8–C10)

**Own:** `server/src/routes/{interview-setup,scheduling,assessments}.mjs`, matching services/repositories, scheduling/clock service with Phúc, owned SQL/seed contributions, `server/test/{interview-setup,scheduling,assessments}.test.mjs`; `03-interview-setup.md`, `06-schedules.md`, `07-assessments.md`; schedule/interviewer client handoff; release evidence and PA4 `SELF_ASSESSMENT_REPORT.md` assembly.

- [ ] R5: deterministic first-fit order already described by the contract; only Shortlisted, qualified interviewer, mutual availability, free selected room, common 15/20/30 duration. No feasible combination means Unassigned with reason, not Rejected. Do not copy the mock's in-memory state as the persistent backend.
- [ ] R6: recalculate both affected rows for applicant/interviewer/room overlaps after every edit; half-open adjacency is allowed. Keep eligibility/current constraints consistent across generate/read/edit/save/confirm.
- [ ] R7: atomic confirmation gates on closed applications, all reviewed, all shortlisted assigned validly and no conflicts. Refusals give 409 and relevant application IDs/reasons. Protect every mutation entry, including setup/regeneration/screening and campaign changes, after confirm.
- [ ] R8 assessment: only assigned interviewer, confirmed completed interview per existing contract, one submission; refuse unassigned/wrong-role/second submissions without modifying the first. Keep assessment eligibility separate from final-result publication. Provide persistence schema and API prerequisites to Trung.
- [ ] Rehearse default-seed browser C1–C11, inspect server reasons in UI, restart without seed and verify records/CVs/results remain. Assemble release ZIP and evidence-based self-assessment after both reviewers approve.

**Primary reviewer: Trung.** Dependencies: Phúc's clock/config/transaction foundation and Trung's shortlist/applicant windows. Phúc additionally reviews locking/clock, and Trung reviews assignment→CV and assessment→result boundaries.

## 4. R1–R8 and S1–S5 test ownership matrix

Names below are proposed **English, ID-first test names**. Implement each as real HTTP assertions in the owning file above, with DB/file-state verification as needed. One cell may become several tests; all 13 IDs need a demonstrably red historical test. Every denial-only/header-absence test includes a valid request that must succeed, so a missing route is not a false pass. Put the positive control inside the same ID-first real HTTP `test(...)`. For S3 assert the target route’s documented successful status before checking the attacker-origin headers. For S4 exercise the same resource with an authorized actor and verify its documented success status and identity/content before checking refusal or note absence. Use 200 only where specified.

| ID | Primary owner | Required test assertions and positive control |
|---|---|---|
| R1 | Phúc | `R1 incomplete campaign cannot publish`: missing required field, reversed dates and missing quota each 400 with matching fields; saved draft unchanged; complete valid draft publishes successfully. |
| R2 | Trung | `R2 invalid submission stores no application or CV`: bad signature, oversized file, 301 words, unknown availability, closed campaign; no DB/file residue; valid PDF at limit and <=300 words succeeds 201 while open. |
| R3 | Trung | `R3 duplicate position returns 409 and A01`: same owner/campaign/content gives error.existingApplicationId A01; different allowed position creates A04 under proposed standard seed; simultaneous duplicates yield one stored application/CV and consistent old-ID response. |
| R4 | Trung | `R4 screening A01 leaves A02 and its note unchanged`: valid Executive shortlist/reject/note requests change only A01; inspect both records before/after. |
| R5 | Trọng | `R5 schedule uses only eligible feasible assignments`: qualification, shared windows, rooms and duration verified from DB; separate no-interviewer/no-time/no-room Unassigned reasons; feasible shortlisted application is assigned. |
| R6 | Trọng | `R6 edits mark both overlapping applications Conflict`: applicant A01/A02 at 09:00–09:20, plus separate interviewer and room collisions; both conflictWith IDs/reasons; adjacent valid edit clears conflict. |
| R7 | Trọng | `R7 confirm blocks invalid state and locks mutations`: separate open/pending/unassigned/conflict cases 409 with IDs; valid closed/reviewed draft confirms; campaign/setup/screening/schedule edits then 409; concurrent edit/confirm cannot leave invalid confirmed state. |
| R8 | Trọng + Trung | `R8 assigned interviewer assesses once and Executive publishes per application`: correct confirmed assignment succeeds, wrong/early/repeated assessment fails; A01/A02 different decisions stay separate, unpublished hidden, repeat publish gives one notification; CV-Rejected cannot get final outcome under current contract. |
| S1 | Phúc auth + Trung queries; Trọng audits owned inputs | `S1 injection cannot widen access or alter schema`: supplied quote/OR/DROP payloads and object-valued input across login/search/filter/sort; no 500, no unauthorized extra rows or schema changes; normal login/search/control query succeeds. Inspect all server SQL: values parameterized; identifiers map from allowlists. |
| S2 | Phúc | `S2 missing JWT secret prevents startup`: child process fails clearly without secret, valid config starts and serves expected endpoint. Separately search all commits/all branches for real .env/passworded DSNs/JWT keys; do not print discovered secret values or rewrite history without authorization. |
| S3 | Phúc | `S3 attacker origin is not allowed`: real known route responds correctly, attacker Origin gets neither wildcard nor echoed ACAO; configured trusted origin works if CORS is enabled. No bare cors(). |
| S4 | All; Trung coordinates projection audit | `S4 private applications CVs interviews and notes are scoped`: studentB cannot read A01/CV; int-comms cannot read/assess A01; studentA cannot screen/edit/confirm/result; no-token CV 401. Owner/Executive/assigned interviewer positive controls succeed. Exercise every permitted GET before/after confirmation and assessment; exact A01 note absent recursively for Applicant/Interviewer. |
| S5 | Trung | `S5 CV bytes limits and generated filenames are enforced`: 5 MiB+1 and HTML disguised as PDF rejected 400/413 with no residue; genuine PDF named ../../index.js accepted under generated safe name; authorized download application/pdf and original bytes; valid upload control exists. |

Additional JWT regression (Phúc): every protected route rejects missing, wrong-secret, alg:none, expired and edited-payload tokens with 401; valid equivalent request succeeds where authorized; unknown email/wrong password responses equal; exp <=24h; users contain hashes, never plaintext demo passwords; role in payload cannot grant privileges.

## 5. Parallel work, review rotation and historical evidence

### Start immediately by owner

| Owner | First independently reviewable output | What the owner needs from others later |
|---|---|---|
| Phúc | Shared HTTP app/test bootstrap and database test setup first. In parallel, draft the auth/campaign examples, organize five demo accounts and write R1/S2/S3 test cases. | Only the seed IDs and owner migration filenames for assembling the full seed. The bootstrap can expose route registration before every route exists. |
| Trung | R3 draft review, application/CV/screening request examples and R2/R3/R4/S5 test cases. Draft the C11 examples and test scenarios against the existing eligibility rules. | Shared HTTP/auth helper to run the first red tests. C11 focused tests can create confirmed interview/assessment fixtures from the agreed schema. The real C10-to-C11 handoff is checked at integration. |
| Trọng | Setup/schedule/assessment examples and R5–R8 test cases. Build the PA5 rules timeline and release checklist during any short wait for the HTTP bootstrap. | Shared HTTP/auth helper for red tests, plus the agreed application fixture fields to create shortlisted rows. The schedule tests need their own DB fixtures before they need Trung's complete screening routes. |

Keep the first shared handoff small and post it in one place by **1 Dec, 12:00**: route registration/auth/error interfaces, test DB/fixture format and migration order, shared IDs and note marker, campaign time and locking semantics, and confirmed-interview/assessment fields. Phúc coordinates. Each owner publishes only the fields or commands their peers consume. Approve contract changes resource by resource so an open issue in C11 does not delay a ready resource. Start the minimal harness alongside contract/test drafting and attach PA5 CI incrementally. Full formatter, lint and server CI are not entry conditions for PA4 slices. This checkpoint is a target, and an unresolved interface blocks only its dependent task.

Each member uses their own checkout and isolated test database or schema, localhost port and upload directory. Each member owns their route, tests, migrations, seed contribution and written evidence. The shared app, package files, seed orchestrator and `BACKEND.md` have one writer. Owners submit focused evidence for that writer. Use the agreed test fixtures for focused checks and real APIs for the integrated flow. Fixtures never replace the cross-owner verification or production guards.

### Gate A — Freeze contract and shared bootstrap

- [ ] Lead reviews plan; owners resolve G0 and sign cross-resource schema/interfaces. During this time all three can draft their resource contracts, fixture manifests and test scenarios independently. Shared package/config/seed orchestrator changes are Phúc's responsibility.
- [ ] Before each approved contract delta, review the relevant diff and commit it separately from implementing code. Preserve Lead's R3 draft; its future commit requires Trung's authorization. Changes to examples/preconditions/IDs also need `## Changes`, not only endpoint shape changes.
- [ ] Phúc supplies minimal runnable HTTP test composition, migrations/test isolation and configuration boundary. Proposed test helper `withHttpApp(t, fixture, callback)` creates an isolated schema/data set, starts createApp on an ephemeral loopback port, gives callback `{baseUrl,pool,uploadDir}`, and cleans only its own resources. Tests begin from the empty DATABASE_URL database and create their own fixtures; no live developer DB or PA3 mock dependency.
- [ ] Domain owners contribute ordered migrations and fixtures; Phúc merges ordering once. Use independent per-test schemas or a documented serial runner; no parallel suite can reseed another test's database or delete a shared upload directory. Do not require working Docker Compose for grading.

### Gate B — Red test, then bounded implementation

For each resource/rule, each owner repeats:

1. [ ] Start from a truthful committed checkpoint. Add ID-first HTTP tests (negative assertions plus successful controls) using the shared runnable harness and approved contract. Execute the exact test command; observe an assertion/behavior failure attributable to the rule, not syntax, missing dependencies or broken setup.
2. [ ] Record command/exit/failing assertion and commit the red tests **before** asking the assistant to implement the behavior. Do not combine red tests and passing feature code in one commit, squash away the red commit or construct the history afterwards. If a rule already passes, do not manufacture a regression; identify new meaningful coverage and report any written-first limitation honestly.
3. [ ] Give the assistant only owned paths and the preserved test/contract/seed boundary. Implement production behavior; rerun the original tests plus adjacent regression tests. Inspect `git diff -- server/test docs/api/ mock/` after every request and reject unrequested weakening or fixture substitution. Approved legitimate rule changes require contract `## Changes` and AI log evidence.
4. [ ] Independently verify relevant API response, persistence and cleanup; propose the focused implementation commit for Trung's review. Commit/push/merge only when explicitly instructed. No .skip/.only/todo; retain original assertion semantics.
5. [ ] In the review, run the originally committed test file against final code, not only the latest edited test. Rehearse checkout of the red-test commit in an approved safe review copy so the evaluator can reproduce its failure; do not switch this shared checkout unannounced.

### Gate C — Cross-review and integration

**Required rotation: Phúc reviews Trung; Trung reviews Trọng; Trọng reviews Phúc.** The author fixes findings. Shared auth/projections, lock protocol, CV assignment scope and assessment/result joins additionally require the affected owner's sign-off.

Each review packet supplies owned paths, approved contract SHA, red-test SHA and observed failure, implementation SHA, exact passing commands/outputs, API examples, dependency/fixture effects and NOT RUN items. Send each slice for review as soon as it is ready. Use the first review window on **2–3 Dec** for platform/auth, applications/CV and interview setup, then **4–5 Dec** for screening, scheduling/confirmation, assessment/results and release evidence. Keep open feedback local to the affected slice. Reviewers run the focused tests on their own clean test database. Keep red/green/contract chronology visible when integrating PA4. Trung starts on `Trung` from the completed `pa3` baseline. The team confirms the PA4 integration target before opening PRs.

## 6. Verification checkpoints

### Contract-file replay versus the checker aggregate run

The **PA4 rubric p.6** requires server stop → fresh seed → start **before each contract file and each BACKEND.md check**. The supplied checker instead reads README first, then alphabetical files, maintains one mutable process/state and does not reseed between files. `--only` filters examples, not seed state; it still discovers the login example globally and does not run its full endpoint-coverage summary. These are different checks, not interchangeable pass claims.

- [ ] Trung coordinates one report per independently seeded contract file. Example from repo root after stopping, seeding and restarting Express: `node tools/contract-check.mjs --base http://localhost:3001 --repo . --only 06-schedules.md --json checks/pa4/contract-06-isolated.json`. Each file's own API prerequisites must establish its required state. Repeat the seed/start cycle for every other example-bearing file, including README if it has examples.
- [ ] Independently reseed and replay **each** BACKEND.md R/S check, including its HTTP prerequisites; S2 uses its documented history/startup commands. Record exact statuses, fields, side effects, process exit and timestamps. Never rely on a preceding check's mutation.
- [ ] Separately fresh-seed once and run `node tools/contract-check.mjs --base http://localhost:3001 --repo . --json checks/pa4/contract-aggregate.json` without --only for full coverage and sequential-state behavior. Read NOTE values; optional --strict-values runs also start fresh. Default checker compares statuses/field names, not full business correctness or headers/bytes.
- [ ] Design prerequisites to replay safely where possible, but never weaken a required 409, unlock a confirmed schedule, or insert a hidden reset endpoint to force both modes green. If isolated and aggregate sequences conflict (e.g. 06 ends Confirmed while a later prerequisite tries to regenerate), identify the exact pair, ask for course clarification and report both results. A successful aggregate run cannot replace the required isolated replay.
- [ ] Use the supplied checker unchanged. Observed repository and Downloads checker bytes have different hashes but **identical text after CRLF/LF normalization**; this is not evidence of a behavioral modification. Do not edit the course checker to accept responses. It reads FRONTEND.md aliases first, then adds BACKEND.md aliases absent there: keep common credentials synchronized and add studentB explicitly.
- [ ] Separately inspect actual PDF/CSV Content-Type, bytes and authorization with real requests. A bodyless expected PDF/CSV response is only status-compared by the checker. Verify stand-in uploads are intentional and real fixture paths exist; do not treat a missing-file stand-in as proof that a real CV was downloaded.

### Server tests, security, seed and persistence

- [ ] In a clean extracted repository, run `npm ci --ignore-scripts` in `server/`, copy `.env.example` to local `.env`, override only PORT=3001, DATABASE_URL and a long random JWT_SECRET as graders do. Every other example value must work. Do not commit or copy real secrets into evidence.
- [ ] Run `npm test` against an **empty** test database; tests create/migrate all needed state offline and finish within 5 minutes. The installation must not need postinstall/native engine downloads. Run the marking-equivalent Node 22-slim/PostgreSQL 17 environment (1 CPU, 1 GB, <=256 processes) when available, and report environment differences if not actually tested.
- [ ] Use a different empty run database for `npm run seed` and `npm start`. Seed twice gives the same logical data/IDs/note/clock/CV availability; startup responds within 30 seconds on PORT/all interfaces. Only DATABASE_URL locates the DB. Local storage avoids the optional object-store network exception.
- [ ] Test injection payloads and sort allowlists, JWT tampering/expiry, missing secret, attacker Origin and every ownership route as in the matrix. Review every branch/commit for real secret exposure; label history inspection separately from a claim that all security checks passed.
- [ ] Record counts and file locations before/after denied or concurrent requests. HTTP rejection alone does not prove no database/CV side effect. Confirm/R3/publish/assessment invariants need transaction/unique-constraint checks, not only disabled buttons.
- [ ] Restart Express **without seed** after the browser creates data. Applications, CV files, draft/confirmed schedule, assessments, outcomes, notifications and persisted progression remain intact. Do not reset fixtures on boot to make direct routes convenient.

### Browser and first-create demonstrations

- [ ] Trọng runs rebuilt `client/dist/` against Express with `/api` forwarding and external network blocked. Test real C1–C11 links/forms for each role, direct routes, reload/Back, widths 360/768/1280 and readable list/drawer. Preserve existing semantic/label/44px requirements; rerun rendered Nu/Accessibility checks for changed screens and distinguish checks not rerun.
- [ ] The standard seed is the marking entry: public published campaign and A01/A02 direct routes remain valid; Executive edits/saves/previews/publishes a working draft without losing existing applications. studentA makes the new Events submission (proposed A04); review studentB's seeded A03 and all new applications before confirming. Show genuine A01/A02 applicant conflict and correction, Unassigned/blocked-confirm reasons, assessment and independent final outcomes/notifications.
- [ ] Phúc/Trọng resolve the default clock/progression under only documented .env.example defaults. The marker must be able to reach closed applications and post-interview assessment using the documented app/API controls without a terminal reseed or direct DB edit. Advancing time never skips missing reviews or invalid assignments.
- [ ] Keep a **separate, explicitly documented clean DB first-create profile** if needed to demonstrate first publication and live two-position submissions as PA3's first-run flow did. Agree profile configuration before implementation and specify its different starting IDs. It is not a substitute for the default-seed marking walkthrough, and neither walkthrough resets mid-run.
- [ ] Rotate JWT_SECRET and restart without seeding; opening a protected page must lead to sign-in with an explanatory message, then successful sign-in resumes usable navigation. Show actual backend reasons, not only generic errors. Upload/open a genuine PDF as each permitted role and try forbidden callers.

## 7. Schedule, hand-in and evidence ownership

| Proposed Vietnam-time checkpoint | Deliverable | Accountable owners |
|---|---|---|
| Nov 30 evening | Lead reviews plan; inventory PA3 deltas and preserve R3 draft; choose stack/schema/clock/encoding | All; Phúc coordinates |
| Dec 1 noon | Publish the small shared handoff. Review resource contracts independently and commit approved changes before their implementation | Phúc coordinates; each owner reviews affected interfaces |
| Dec 1 evening | Publish runnable Express/DB/HTTP-test bootstrap and install proof. Run and record the first red tests per ready resource | Phúc platform; all tests |
| Dec 2–3 | Work in parallel and review the first slices as they arrive. Check application-to-scheduling fixtures as soon as both owners can run them | All three |
| Dec 4 evening | Finish R1–R8/S1–S5 slices and `BACKEND.md` contributions. Verify real C10-to-C11 handoff while peer reviews continue | Each owner |
| Dec 5 | Integrate reviewed slices. Run the shared lifecycle and, in separate copies, isolated contract replay, security/seed tests and browser/restart checks | Trung checker; Phúc runtime; Trọng browser |
| **Dec 6 evening** | **Internal completion.** Fix remaining findings, rebuild, rehearse from an extracted copy, finalize evidence and approve the PA4 ZIP | Trọng coordinates; all approve |
| Dec 7 by 20:00 | Submission buffer. One designated member submits and verifies correct attachment/account | Team chooses submitter |
| **Dec 7 22:00** | **Official deadline** | Designated submitter |

### Required documents and rubric evidence

All required PA4 documents and test names are English. BACKEND.md has nine sections: **Team; How to run/config/database version; Demo accounts; Data model; Rules and checks; Uploads; Sign-in/token storage rationale; Product owner decisions; Not done**. Rules and checks includes all 13 R/S IDs, enforcement file, ID-first test name and executable requests/commands with independent prerequisites. Phúc composes the document; each owner supplies verified rows. Preserve earlier AI log entries and add `## PA#4`; brief.md contains actual ordered PA4 prompts, with PA3 retained in history, not retroactively invented prompts.

| PA4 criterion | Max | Evidence owner / artifact |
|---|---:|---|
| 1 Contract served | 15 | Each resource owner; Trung's isolated and aggregate reports, approved contract commits |
| 2 R1–R8 | 15 | Matrix owners; HTTP assertions and independent BACKEND.md requests |
| 3 Real API C1–C11 | 10 | Trọng walkthrough; Phúc 401; Trung CV/results; persistence after restart |
| 4 Structure/DB/seed | 5 | Phúc composition/migrations; all seed contributions and twice-seeded state |
| 5 JWT/roles | 10 | Phúc test/history/response evidence, no plaintext credentials in DB |
| 6 S1–S5 | 15 | Matrix owners; scope/media/side-effect/security evidence |
| 7 Tests | 10 | All; executable original red-test commits, final passes, no weakening/skip/only/todo |
| 8 Brief/rules | 5 | Phúc composes; each owner supplies actual prompts/config/constraints |
| 9 AI log | 10 | Each owner; actual task/check/Changed/Rejected and commit traceability |
| 10 History | 5 | All; approved contract and red-test commits before code, truthful authorship |

- [ ] Evidence under proposed `checks/pa4/<owner>/` and `checks/pa4/release/`, screenshots under `screenshots/pa4/`; each record states SHA, environment, DB starting profile, command/route/role, expected/actual, exit and PASS/FAIL/NOT RUN. Do not relabel PA3 checks as PA4 passes.
- [ ] Keep actual assistant corrections and the test/request that caught them; rubric rewards at least two specific corrections but never fabricate mistakes or Rejected entries. After every assistant task retain evidence that original tests were not weakened. No secret-bearing command outputs in AI logs.
- [ ] ZIP the real repository folder with hidden `.git`, `server/` source/schema/test/package+lockfile/.env.example, `docs/api/`, client source and newly built `client/dist/`, updated rules, BACKEND.md, brief.md, AI-LOG.md, PA4 SELF_ASSESSMENT_REPORT.md. Exclude **every** node_modules, server/.env, uploaded CVs, credentials and local DB files. Keep a safe source seed CV asset so seed can restore required fixture downloads; distinguish it from runtime uploads.
- [ ] Local storage is proposed; if team instead approves private object storage, document its host/config and provide working `marking.env` **beside** ZIP, outside Git and ZIP, as the rubric requires. That is a separate approval decision, not authorization to publish credentials.
- [ ] Confirm roster, then use `24127107-24127311-24127576_<actual-total>.zip`, IDs ascending and total matching the ten-row self-assessment with evidence/Not done. Use the current Classroom template when obtained; it was not inspected in this planning task. Submit from one member's student HCMUS account. Do not use GitHub Download ZIP/git archive/fresh clone as a substitute for folder packaging. Package PA4 first and retain its revision P, archive hash, ten-row report and AI log bytes. PA5 follows on the same lineage with dossier/evidence/report changes only. Compare client, dist, server, lockfiles and build/gate configuration between snapshots. Use separate assignment output folders if the two required basenames match.
- [ ] Extract the candidate ZIP into a fresh review directory and run the grading-equivalent install/test/seed/start/browser checks there, not just in the original checkout. Prove hidden history, lockfile, dist assets, migration/seed CV availability, absent runtime uploads/secrets/node_modules and correct totals. Record the ZIP hash and exact extracted-copy evidence; after any source/contract/client change rebuild/recheck affected items and replace stale evidence.
- [ ] Self-score honestly; rubric includes honesty adjustments. Late penalties are under 2h −20%, 2–24h −50%, over 24h not accepted. A nominated submitter and actual upload verification remain team decisions.

## 8. Assistant handoff, review focus and open decisions

### Proposed bounded prompt (use only after Lead review and prerequisites)

```text
Implement only OWNER's approved ClubFlow PA4 task SCOPE in server/.
Read the PA4 rubric, product brief, current docs/api/, approved team decisions,
and the existing PA3 client integration first. Follow the reviewed database,
libraries and .env.example variables; add no install-script dependency.
The approved contract SHA is CONTRACT_SHA. The genuine red HTTP test commit is
RED_SHA; its observed failure is FAILURE. Preserve the original assertions.
Enforce relevant R1–R8 and S1–S5 at the API boundary and persist data in the DB.
Never weaken a test, edit the contract or seed to make code pass, invent an
endpoint, build SQL from request strings, use bare cors(), or add a JWT secret
fallback. Report a missing interface and stop the dependent integration instead.
Run original focused tests and relevant positive controls, check DB/file side
effects and report exact observed commands, exits and NOT RUN limitations.
Keep prompts/checks truthful in brief.md and AI-LOG.md. Preserve teammate edits.
Do not stage, commit, push, create/switch branches or merge without Trung's
explicit instruction; propose the focused diff and verification for Lead review.
```

This template is a proposal, not evidence it was already used. The red test and approved contract must actually exist before replacing its placeholders. For future milestones: **Agent Plan supplies plan → Lead reviews → Lead sends scoped prompt to Agent Code → Lead independently reviews code and checks**. Plan approval does not waive contract-first/red-test gates.

### Review focus tied to tasks

- Duplicate concurrent requests and a failed DB insert can leave orphan CVs; Trung's R3/S5 tests assert one logical record/file and rollback cleanup.
- A valid JWT with stale/edited claims or another role's ID must not leak data; Phúc's token suite plus all S4 projections use successful controls and check every response depth for the seed note.
- Confirmation racing a submission, shortlist or setup edit must not produce an invalid confirmed schedule; all writers share Trọng's transaction/lock protocol and R7 concurrency test.
- Per-file fresh-seed setup and aggregate execution may conflict after a lock; Trung records both replay modes and requests exact clarification instead of changing domain rules or checker behavior.
- Seed/profile/clock drift and upload persistence can make the browser pass only once; Phúc/Trọng test defaults, twice-seed and restart-without-seed, while Trung verifies surviving authorized CV bytes and outcome notifications.

### Explicit open items for Lead/team

1. Approve shared interfaces, migrations and test isolation incrementally for the slices consuming them. Agree any Git publication separately with Trung.
2. Review R3 together with the coordinated seed/example batch. Assign dependent work only against its corresponding contract commits.
3. Finalize studentB credentials/application/status, A04 next-ID mapping and exact A01 note, then update every affected contract/example/check before implementation.
4. Approve default APP_TODAY, persisted demo progression, .env.example defaults and the separate first-create profile; prove default grading walkthrough does not depend on a non-default scenario.
5. Approve JSON-only versus proposed additional multipart encoding, exact field mapping and size policy. Validate original-client compatibility and S5 HTTP probes with real bytes.
6. Agree independent example prerequisites and resolve any isolated-versus-aggregate conflict with course evidence. No course or product-owner clarification is claimed here.
7. Confirm current C11 contract interpretation and cite any real product-owner clarification relied on; do not revive an old proposal allowing final results for CV-rejected applications without explicit approval.
8. Choose submitter and current Classroom assessment template; after implementation obtain actual runtime/security/browser/extracted-ZIP evidence. None of those acceptance checks was run by this planning task.

## 9. Completion checklist

- [ ] Lead accepts/revises this plan and owners record approved decisions with dates and links/SHAs.
- [ ] Contract deltas and genuine runnable red tests precede implementation; original tests pass against final code.
- [ ] All 30 baseline endpoints plus any approved additions are served by Express, all R/S checks pass, no bypass remains through raw HTTP.
- [ ] Independent fresh-seed files/checks and separate aggregate checker have actual outcomes, with unresolved discrepancies explicitly reported.
- [ ] Default C1–C11 browser walk works against final dist/Express; 401 recovery, actual server reasons, CV authorization and restart persistence verified.
- [ ] Required cross-reviews complete, all ten rubric rows have evidence, documents/prompts/history are truthful, extracted ZIP passes rehearsal.
- [ ] Only after Trung's instruction: reviewed commits/integration/package submission; no automated force-push, merge or history reconstruction.
