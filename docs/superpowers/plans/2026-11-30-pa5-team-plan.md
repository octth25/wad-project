# ClubFlow PA#5 — Harness and AI Dossier Team Plan

**Goal:** Deliver an honest, reproducible dossier showing how ClubFlow's rules, automatic gates, AI log and human decisions evolved, together with the single final build used for PA6.

**Architecture:** Preserve historical evidence first. Prepare gate engineering, incident/log investigation and rules/human-gate/release documentation in parallel, then consolidate reviewed contributions into one root `HARNESS.md`. Finish with actual fresh-copy gate runs on the human-approved `final` tag and a matching repository ZIP; never reconstruct historical incidents or backdate harness commits.

**Proposed tools:** Locally pinned Prettier formatter checks, ESLint for JavaScript/JSX, existing Node test runners plus PA4's real HTTP/database tests, and GitHub Actions running the same documented commands on every push. These tool/command/config changes are proposals requiring Lead/team approval; this plan does not implement them. Preserve JavaScript/BrowserRouter/plain CSS in `client/`, the root static prototype, and PA4's proposed `server/` boundary.

**Sources:** Complete seven-page `C:/Users/Admin/Downloads/PA5-rubric-harness-and-ai-dossier.pdf`; [PA5 Drive folder](https://drive.google.com/drive/folders/1CKhRwIAvKU6Zx44zzrpPanNgCrfgbaXq); actual Git history, `AGENTS.md`, `AI-LOG.md`, `.github/workflows/ci.yml`, root/client package scripts, PA2 records in `checks/` and PA3 records in `checks/pa3/`; `docs/superpowers/plans/2026-11-30-pa4-team-plan.md`; Lead's explicitly reported live Actions queries and client-test result. A historical report is evidence to inspect, not a freshly repeated check.

**Date and deadline:** 30 November 2026. PA5 is **5% of the course, 100 points**, due **Monday 7 December 2026, 22:00 Asia/Saigon**. The submitted final build is also the PA6 oral build; **8 December oral** is the supplied coordination date, not a PA6 rubric independently inspected here.

**Status and authorization:** Planning only, pending Lead review. Create only this file, leave it unstaged, preserve all concurrent PA4 edits. No staging, commit, switch/branch/worktree, push, tag, workflow change, implementation, submission or release operation is authorized by this task. Future operations remain human gates.

## 1. Observed baseline, policy and evidence limits

- Observed branch is `Trung`, HEAD `6c2731435aa61fda8003320471a6a0dfb162958e`. Existing unstaged changes are `docs/api/04-applications.md`, `docs/api/README.md`; the PA4 plan is untracked. Preserve them exactly. No `final` tag, root HARNESS.md, checks/gates-final.txt or checks/ci-runs.png was found in the local inspection.
- `.github/workflows/ci.yml` was introduced at `1cf1ae0`. The inspected current workflow triggers only for pushes/PRs targeting `main`, installs root dependencies with `npm ci` and runs root `npm run build`. The root build targets the older `apps/api` and `apps/web` workspaces, not `client/` or future PA4 `server/`. It is not evidence of formatter/linter/test gates, current PA3 test CI or PA4 tests.
- **Lead-reported live evidence:** `gh run list --repo octth25/wad-project --limit 30` returned 25 completed successful runs, including [PA2 run 42623486364](https://github.com/octth25/wad-project/actions/runs/42623486364) and [PA3 run 45822494329](https://github.com/octth25/wad-project/actions/runs/45822494329). Lead's separate `--status failure --limit 30` query returned `[]`. No failed run was found in that query; there is no verified historical red/green Actions pair yet. This does not prove that no failed run ever existed outside queried/retained history.
- Lead ran `npm.cmd --prefix client test` (**23/23**) and `node --test mock/tests/server.test.mjs` (**3/3**) in the current working tree. These are PA3 baseline results. Repeat final gates on the final tag with the PA4 HTTP suite included.
- Existing PA2 validator/responsive records and PA3 checker/browser/review records are source artifacts. Their claims need SHA, author and capture verification before they become dossier incidents. A green record shows a check succeeded at that point; it does not alone show what caught an earlier assistant mistake.
- The rubric scores semester history. A new dossier may describe it but cannot create it. At least three real assistant-error incidents across at least two milestones, one caught by an automated gate, must be substantiated; planned TDD failures, deliberate gate probes and ordinary team requirement changes are not automatically assistant mistakes.
- PA5 policy requires formatter check, linter and tests with red evidence per gate, same commands in CI on every push, seven HARNESS sections, two rule lines traceable to incidents/log, preserved PA2–PA4 submitted AI logs, a human-approved `final` tag and fresh-copy final output. Current evidence gaps remain gaps until actually closed.

## 2. Parallel ownership and review rotation

| Owner | Proposed primary work and file ownership after approval | Reviewer |
|---|---|---|
| **Phúc — 24127107** | Formatter/lint/test command design, pinned dependencies/lockfiles, future gate config and Actions wiring/evidence. Supply HARNESS Gates and How to run contributions with exact scripts, setup and red/green run IDs. Coordinate client/server command parity with PA4 owners. | **Trọng reviews Phúc** |
| **Trung — 24127576** | Incident evidence matrix, actual assistant attribution/check/fix links, PA2–PA4 submitted AI-LOG extraction/comparison and append-only correction plan. Supply Self-review and per-member log evidence; audit unsupported assertions. | **Phúc reviews Trung** |
| **Trọng — 24127311** | Complete rules-file timeline, human-gate records, rules-to-incident/log links, final-run/release/ZIP evidence and self-assessment composition. **Single coordinator/writer for root HARNESS.md** after reviewed contributions. | **Trung reviews Trọng** |

All members contribute the Team table and a short reflection for What we would change; Trọng composes one paragraph. Phúc owns gate commands/config, not historical incident attribution; Trung owns preservation evidence, not silent rewrites of teammates' logs. Cross-boundary changes require both owners' review. The author fixes review findings; Lead approves the consolidated plan/dossier and implementation handoff.

### Work that can start while PA4 is incomplete

- [ ] **Phúc:** Inventory Actions and prepare formatter, lint and client test gates against the current tree. Prove local failures for each ready gate in isolation, then collect real CI run evidence when authorized. Add the PA4 server test command when it is runnable. Keep any early client-only run labelled with its exact scope. Start every-push CI alongside formatter/lint/client tests. Attach a PostgreSQL 17 service and runnable PA4 server HTTP test job once the minimal harness is ready. Keep test jobs and configuration separate where practical.
- [ ] **Trung:** Verify PA2/PA3 incident candidates and preserve available submitted logs now. Send Phúc each finished incident packet for review as it is ready. Keep a separate list of missing original evidence. Add real PA4 incidents and the PA4 log comparison when those records exist.
- [ ] **Trọng:** Draft the seven HARNESS headings, rules timeline and human decisions from existing history. Build the release checklist and evidence slots now. Add gate rows, incident paragraphs and archive evidence as their owners send reviewed contributions. Trọng alone writes `AGENTS.md`. Schedule a focused early backend-rules commit, then a separate command update as each gate becomes runnable. Phúc supplies the tested commands and owns tooling/CI commits. Mirror the exact commands in AGENTS, HARNESS and CI. Any branch publication requires separate authorization from Trung.
- [ ] Reserve the bulk of **1–4 Dec** for each member's PA4 feature slice. Use the PA5 tasks above as small independent work items or when a specific PA4 interface is blocked. No member waits for all PA4 code or all PA5 drafts to send a focused review. Record real defects when they occur. Keep planned TDD failures and deliberate gate probes distinct from assistant incidents.

### Small handoffs across milestones

| Handoff | What to send | What can continue while it is pending |
|---|---|---|
| PA4 platform to PA5 gates | Runnable server install/test commands, Node/DB versions, safe test env and exit behavior | Phúc can set up current-scope formatter/lint/client checks and inspect Actions. Trọng can draft run instructions with server items marked pending. |
| Incident and gate packets to HARNESS | Exact commit/run identifiers, actual detector, result and limitations | Trung can verify other incidents. Trọng can finish Team, timeline and Human gates and accept reviewed packets separately. |
| Reviewed PA4 build to PA5 release | Integrated source/config and compiled client, setup/verification notes, release SHA candidate | Rehearse packaging and document review in parallel. The final combined gates, final tag and ZIP checks wait for the approved build. |

Use the same reviewer rotation for small drops: Phúc reviews Trung, Trung reviews Trọng, Trọng reviews Phúc. Aim to pass around the first historical incident, rules and gate contributions by **3 Dec**, then the consolidated release evidence on **5–6 Dec**. Trọng remains the single writer of root `HARNESS.md`. Each member supplies only their owned evidence and any resulting correction so reviews do not fight over shared files.

### PA4 dependencies before PA5 final acceptance

- PA4 supplies the final server package/lockfile/.env.example, database/setup instructions and R1–R8/S1–S5 HTTP suite. A PA3 mock test is useful additional coverage, not a replacement for PA4 server tests.
- Finish the PA4 browser C1–C11, JWT recovery, upload permissions, persistence and independent contract-file/check replays before treating the final product as the PA6 build. Preserve the PA4 plan's distinction between isolated grading replays and the course checker's aggregate run.
- Gate wrappers must use PA4's empty test database and seed isolation correctly. Avoid any gate that resets a developer or release database implicitly. Keep private credentials out of Actions logs and committed evidence.
- Freeze the product at the reviewed PA4 snapshot. Package PA4 first and PA5 second on the same release lineage, with assignment-specific reports and totals as detailed in section 7.

## 3. Required HARNESS.md structure and deliverables

The exact seven headings below implement the rubric. Contribution filenames/IDs and gate commands below are proposals, not existing artifacts. Root HARNESS.md is written only after Lead authorizes that task.

| HARNESS section | Required content | Contribution owner / closure evidence |
|---|---|---|
| **1. Team** | Full names, student IDs and actual ClubFlow areas across milestones; no author inference from alias alone. | All; Trọng coordinates roster against submitted docs. |
| **2. The gates** | One row per gate: check, tool, exact command, actual execution locations (save/hook/CI), introducing SHA and real red run/commit. Separate build, validators and optional checks from the three required gate categories. | Phúc; config/script diffs, original failure output and green fix run/SHA. |
| **3. How to run them** | Fresh-copy setup, supported Node/tool versions, root/client/server install lines, DB/version and .env.example variables; one command per gate or clearly labelled per-folder commands; [Actions page](https://github.com/octth25/wad-project/actions). | Phúc; independent reviewer follows the instructions with no global lint/formatter dependency. |
| **4. Rules file timeline** | Every actual AGENTS.md change since creation: date/SHA, exact line added/changed/removed, reason tied to an incident, actual AI-LOG entry or documented team decision. At least two rule lines trace to incidents/log. | Trọng; `git log --follow -p -- AGENTS.md`, inspected commits and two verified links, not invented causation. |
| **5. Self-review** | At least three verified assistant mistakes spanning at least two milestones, one detected automatically. For each: original output/attribution, precise failed check, fix SHA/diff, rule timeline row or explicit reason no new rule was needed. | Trung; provenance matrix and independent reviewer verification. |
| **6. Human gates** | Irreversible/high-impact decisions and work deliberately not delegated: who acted, who approved, why, where recorded, and Tool:none/Rejected evidence for at least one real non-delegated task. | Trọng + actual actor; approval/log/commit records, not a generic future checklist presented as history. |
| **7. What we would change** | One concrete paragraph naming the first gate the team would establish next project and why the verified incidents support it. | All; Trọng composes only after incidents/gate limits are reviewed. |

Additional release deliverables: one project-wide English AI-LOG.md preserving original submitted entries; English PA5 six-row SELF_ASSESSMENT_REPORT.md; actual `checks/gates-final.txt`; authentic `checks/ci-runs.png`; config/lockfiles/workflow and optional hook if actually used; final frontend/backend and hidden `.git` in the repository ZIP.

## 4. Gate engineering and real red/green evidence (Phúc)

### Proposed commands and scope to agree first

| Gate | Proposed root command | Intended scope and proof |
|---|---|---|
| Formatter | `npm run format:check` | Non-writing Prettier check over agreed maintained HTML/CSS/JS/JSX/config/docs. Exclude generated dist, vendor/dependencies, binary assets, runtime uploads and captured evidence. Put the entire root `AI-LOG.md` in `.prettierignore` (or enforce equivalent exclusion). Verify the formatter skips it and its hash survives formatting. |
| Linter | `npm run lint` | ESLint with explicit JS/JSX/browser/Node contexts for current client, mock and future server. Scope and exemptions reviewed; SQL injection or domain tests are not magically proved by generic lint. |
| Tests | `npm run test:all` | Proposed wrapper runs client tests, mock regression if retained, and PA4 server HTTP tests with separate DB setup/isolation. Every child exit propagates. Print each executed command and code; no missing-server fallback accepted in final. |

These root scripts do **not** exist at this baseline. Phúc proposes exact pinned dependencies and folder-level subcommands; Lead approves before implementation. Keep installation compatible with PA4 `npm ci --ignore-scripts` in server and required offline operation after install. Do not repurpose the unrelated existing root build as evidence of these commands. Build/client browser/contract/security checks may be extra gates, named separately with honest locations and limits.

- [ ] Freeze formatting scope and rules before baseline formatting. Make explicit one-time formatting changes reviewed, preserve product behavior and historical logs, and keep formatting/configuration commits distinct from feature code. No formatter command writes during its check.
- [ ] Add scripts/config only after approval; run each locally in a fresh authorized copy. Gate must return nonzero for its violation, zero when corrected, including from CI. Check shells/paths work on the documented environment; no `|| true`, `continue-on-error`, success-only summaries or ignored child failures.
- [ ] Evidence packet per gate: introducing config SHA, precondition/setup, actual failing input diff, exact command+exit+output, failure commit/run if committed, correction SHA, final green output/run. Reviewer repeats red and green states in an isolated authorized copy. At least one failure must be specific to each gate, not merely an unrelated install outage blocking all jobs.
- [ ] Prefer an authorized PA4 red-test push after the minimal harness runs. Verify the intended assertion fails, save the completed red run URL/log/SHA, then push the green implementation separately after authorization and save the successful run. Wait for red completion or configure concurrency to preserve it. A planned red test demonstrates test-first development. Count an assistant incident only with independent attribution and detection evidence. For formatter and lint retain a failing commit/run and its correction for each gate. If needed, obtain approval for narrowly scoped deliberate probes and label them with their actual dates and purpose.
- [ ] Keep gate jobs independently runnable so a formatter failure does not hide whether lint/tests can fail. For a test probe, change controlled source behavior against an existing assertion; do not loosen/remove the assertion as the supposed green fix. Do not break the shared branch or publish deliberate red code without approval.
- [ ] New CI must run the **same** documented formatter/lint/test commands on **every push** (no current main-only restriction or paths filter that silently skips them); retain PR coverage as a proposal. Document DB service/version/env and local parity. Current build job may remain additional; changed CI needs review and human-approved push.
- [ ] Review all gate/config/test diffs for disabled lint rules, eslint-disable, skip/only/todo, assertion loosening and ignored exits. A justified scope/rule change needs an explicit HARNESS/commit explanation and approval; an unreported weakened gate affects the rubric band.

### Actions evidence acquisition

- [ ] Keep Lead's successful PA2/PA3 run links as leads; open the runs and identify event, workflow revision, head SHA, check commands and conclusion. Save raw metadata/log references when permitted. Do not claim they ran future PA5 gates.
- [ ] Obtain a real red Actions run followed by the green **fix commit**, preferably the authorized PA4 red-test/green-implementation pair above. Record red and green URLs/IDs, exact SHAs and failed/restored checks; a successful rerun without a code correction is not automatically a green-fix commit.
- [ ] Capture the actual repository Actions page into **`checks/ci-runs.png`**, long enough to show runs from more than one milestone and at least one red run plus its subsequent green correction. Keep readable head/commit/time/status context and a text index mapping rows to run URLs. Multiple authentic captures can supplement one long capture; no generated/painted status, shuffled chronology or fabricated UI.
- [ ] New demonstrations cannot create a missing old milestone run. If history/log retention cannot establish the requested span or failure pair, state exactly what is missing, what the query found and expected score limitation. No red Actions evidence currently exists in the reviewed query.

## 5. Incident evidence and original-log preservation (Trung)

### Candidate ledger: investigate before calling these incidents

The SHAs below exist and selected diffs/log passages were inspected. The listed fix or log is not by itself proof of assistant attribution or of an original failed automated gate. No candidate is pre-approved as an incident.

| Candidate | Observed lead / possible detector | Verification needed |
|---|---|---|
| PA2 HTML nesting/ARIA correction, `34d3c53` (Phúc author) | Diff changes index HTML; validator PNGs added. PA2 log describes invalid markup and Nu checks. | Confirm exact offending assistant output, original validator findings/date, correct fix scope/actor, relevant submitted log and whether the detector qualifies as a documented automated gate. A PNG of only the green result does not prove red detection. |
| PA2 CSS/body-scope integration, `79d790c`, or narrow select fixes `5020fb1`/`59f9481` | Existing AI log and responsive records describe lost styles/clipped controls and subsequent visual fixes. | Verify each named commit/diff and attribution, width/check evidence and original output. Choose one exact incident, not repeated counting of one defect. Browser/manual detection must be labelled manual. |
| PA3 missing C9 blocker IDs, `f8f6aa2` (Trọng author) | Diff updates API error copying, schedule UI, tests and log; this can explain incomplete applicationIds rendering. | Identify original failing request/UI or test and who caught it. A test added with the fix is not proof it failed in CI earlier. |
| PA3 coordinated C7 Retry, `c76fe47` (Trung author) | Source/log show a single Retry originally recovered schedule only, leaving list/detail errors; later source coordinates failed reads. | Confirm original assistant output and original reproducer/check. Log reports headless Chromium checks after the fix; no unsupported pre-fix automated-run claim. Preserve known corrections to older log text separately. |
| PA3 C8 rendered ARIA error, `28be3ef` candidate feature/fix commit | AI log records Nu rejecting aria-labelledby on a generic div and a correction. | Find retained red validator response/capture or contemporaneous prompt evidence and exact source/fix. If bad source was corrected before its first commit, say so; do not invent a bad historical commit. Automated-gate qualification needs evidence. |
| Future PA4 genuine incident | PA4 red HTTP tests, diff review or CI may catch a real assistant defect during implementation. | Record only after it occurs, with real failing output, implementation/fix SHAs and attribution. A missing-yet-unimplemented endpoint in planned TDD is not an assistant mistake. |

- [ ] For at least three accepted incidents across at least two milestones, use IDs I-01 etc and record: milestone/date, original assistant tool/request/output source, producer versus reporter/reviewer/fixer, detector command/route/width, actual observed wrong result, fix SHA/file/diff and verifying rerun, rule link or reason no new rule was needed.
- [ ] At least one accepted incident was **caught by an automated gate**, not solely a teammate noticing a bug. A newly automated reproduction of an old manually found bug must be labelled retrospective reproduction; it does not change the original detector. If qualification/evidence is absent, leave that requirement open rather than upgrading an incident's story.
- [ ] Ask actual members to verify attribution. Historical Git author strings such as `Carter Lynn Murphy`, account aliases or an AI-LOG consolidation author do not prove which person prompted the assistant. Record supported corrections in new notes; do not amend/rewrite historical commits to improve attribution.

### Preserve what was actually submitted

- [ ] Obtain actual PA2, PA3 and eventual PA4 submitted archives from the submitter/Drive, recording archive name, submission date, SHA-256 and submitter evidence. Locate `AI-LOG.md` inside each and preserve its raw bytes and hash in read-only source copies. Lead compared the local `24127107-24127311-24127576_95.zip` entry `wad-project/AI-LOG.md` with the current file. They are byte-identical with SHA-256 `63900f6cb2507b69632d7a9c0976667b80c4910d831d1c47086f22113847ed92`. The team still needs to confirm that this local ZIP matches the actual PA3 submission.
- [ ] Compare submitted log bytes/content with current root AI-LOG and corresponding historical Git blobs. Record hashes, encoding/newline differences separately from changed wording; retain a content/entry mapping and exact substantive differences. A Git snapshot alone is not proof it matches the submitted ZIP. Different hashes alone do not prove rewritten meaning.
- [ ] Keep all submitted entries and their meaning intact. Add dated PA4/PA5 entries/corrections instead of replacing old Changed/Rejected/evidence/approval text. If existing later edits already changed an earlier entry, record the discrepancy and original wording/source in an append-only provenance/correction entry for Lead review. Do not silently reconstruct a supposedly original consolidated log.
- [ ] Inspect known history hazards: deletion/consolidation commits `aa4ee73` and `31ae87a`; earlier-entry edits in `c76fe47` and `6c27314`. The latter changes a queued Phase 2 sentence to completed. These are observed Git history facts, not proof of a mismatch with a specific submitted archive; determine whether each edit preceded or followed that actual submission.
- [ ] Preserve the PA2→PA3→PA4 entries by all three members, actual dates/tools/requests and concrete Changed/Rejected evidence. Append PA5 tasks at the time they occur. Do not reformat, translate, re-sort or rewrite historical entries merely to make an English dossier look consistent; report any legacy language/order issue and append clarification.
- [ ] Preserve raw submitted logs even if personal data/secrets are discovered; do not redistribute sensitive bytes into committed dossier evidence. Escalate privately for human redaction/credential rotation approval while recording the evidence limitation. No real CV/account/service credential in prompts or seed.

## 6. Rules timeline and human gates (Trọng)

### Complete timeline and rule traceability

- [ ] Review `git log --follow -p -- AGENTS.md` and relevant merge/rename paths. Observed leads include creation `50a0918`, PA2 alignment `4c74f54`, team/CSS/hand-in change `04dc61c`, PA3 foundation `08fe201` and integration-boundary addition `9f6d315`. Verify all changes, exact original dates/lines and reasons; do not treat this partial lead list as the completed timeline.
- [ ] At least two actual rule lines must map to verified incident/log entry IDs through the timeline. Potential links to investigate include scoped page CSS/team integration rules at `04dc61c`, the explicit PA3 boundary at `9f6d315`, and later new PA4 test/contract/seed protection rules when actually approved. Do not say a rule was caused by a later incident; if it came first, describe subsequent reinforcement or a team-decision origin truthfully.
- [ ] Proposed Nov 30–Dec 1 backend rules commit by Trọng: short active rules readable in roughly two minutes, actual stack/commands matching HARNESS, migrations-only schema changes, parameterized SQL, explicit CORS policy, no real CVs/personal data, no secrets, no test/contract/seed weakening, no unapproved irreversible action. Keep PA2 constraints available in appropriately scoped reference material without applying JS-disabled rules to React. Lead must approve any rules restructuring; it is not part of this plan-only change.
- [ ] New rules can trace to real PA4 log entries/defects but cannot be dated as PA2/PA3 additions. Include creation, changes and removals, not only flattering changes.

### Human gate register

| Action/work to account for | Proposed accountable human | Evidence required; current state |
|---|---|---|
| DB reset, migration, destructive seed and choosing a target DB | Owning member with Lead/Trung approval | Actual approval, command scope, environment/backup decision and log. PA4 operations are pending, not performed history. |
| Push/integrate into main, release/tag and submitted ZIP | Trung/Lead authorizes; designated release member executes | Actual approval and commit/tag/package metadata; current task authorizes none. |
| Confirm schedule or publish applicant result | Actual test/demo operator; real-world operator if applicable | Separate fictional test/demo actions from real service publication; role, request/response and logged human decision. Don't describe all unit fixture writes as irreversible real-world releases. |
| Real student's CV or personal data | Team prohibits use for this project/demo | Never list and any actual rejection record. Do not upload one merely to show a gate. Fictional CV test is not real-student consent evidence. |
| Work not delegated because the team did not understand it | Member who actually retained the work | At least one truthful Tool:none or Rejected log entry, reason, actor and resulting artifact/review. A proposed non-delegation policy does not prove it happened. |

- [ ] Ask each member which tasks they genuinely retained; do not invent a hand-run deployment, security review, assessment or UI check. Record who ran versus who approved and point to an actual log/author/hook/branch setting; never claim branch protection or a pre-commit hook exists without inspecting it. Record a genuinely human-only task in `AI-LOG.md` with `Tool: none` or `Rejected`, the reason, artifact and reviewer. Score the row from the full evidence.
- [ ] Inspect current folder and whole history for real service secrets without printing them in evidence. A removed live secret still needs rotation by its owner and an append-only AI-LOG correction. Rubric distinguishes real-service secrets from local-only demo values; do not falsely claim a clean history or classify every fictional password as a leak. `.env.example` lists variables with safe placeholders, never real secrets.

## 7. Final-copy gates, immutable final tag and ZIP

The final build needs one identity for PA5 and the **8 December PA6 oral**. Do not claim the current 23/23 result or a PA4 rehearsal is a final-tag result. A release rehearsal is labelled with its actual candidate SHA and date.

### Proposed release protocol, pending explicit human approval

1. [ ] Complete the PA4 product, reviewed gates, client build, BACKEND.md, brief.md, PA4 log and ten-row PA4 report. On human approval record revision P, create and extract-check the PA4 ZIP named with its PA4 total, and retain its hash and exact AI log bytes. On that same lineage append PA5 log entries and finish HARNESS, Actions evidence and the six-row PA5 report. Review the P-to-candidate diff: only dossier/evidence/report changes. Compare client, server, lockfiles, gate/build config and compiled dist hashes including any artifacts outside Git. Verify the extracted PA4 AI log is a byte-identical prefix of the PA5 log. Label any pre-tag gate run as rehearsal.
2. [ ] Lead reviews the exact proposed release commit **F** and the expected packaging/evidence procedure. Verify no existing `final` points elsewhere. Only after human authorization, commit the approved release contents and create **one `final` tag at F** before packaging. Record its full SHA. Do not move/force/delete an already approved final tag to absorb newly captured files.
3. [ ] In a fresh authorized copy/clone, check out `final`, install dependencies per HARNESS and PA4 requirements, provision a fresh isolated test DB and safe .env from example. Run every exact HARNESS gate, collecting complete stdout/stderr and each exit in a temporary transcript **outside the tracked tree**. Record tool versions, setup, final SHA, commands and real time. A failing command remains visible and overall failure propagates; do not truncate it to a successful summary.
4. [ ] After those actual final-tag runs, place the transcript at **`checks/gates-final.txt`** in the release folder and include it in the ZIP. **Proposed reconciliation:** this is a generated final-derived release artifact, left untracked relative to F, not a claim that F contains output created after its own commit. Gate scopes explicitly exclude captured output/binary evidence so capture does not alter source/config under test. Record tracked-tree equality with F and hash of the generated transcript. The required file is absent at this baseline, so do not overwrite a pre-existing tracked file under this protocol.
5. [ ] Keep tracked product/harness/build content identical to F. Include real `checks/ci-runs.png` (prefer captured/committed before F; if final-derived, identify it as the same kind of generated artifact). Zip the actual repository folder with hidden .git and the generated final evidence, never GitHub Download ZIP/git archive. Exclude every node_modules, .env, credentials, runtime uploads and local database; keep .env.example and seed-safe fictional assets, built client/dist, server source/lockfiles and dossier.
6. [ ] Trọng records candidate ZIP SHA-256, then verifies an extracted copy has final resolving to F, tracked files matching F, expected evidence hashes, correct contents and runnable instructions. Re-run the gates from that extracted copy and compare commands/outcomes with gates-final.txt; variable duration/paths do not authorize invented byte-for-byte output equivalence. Preserve actual extraction transcript separately. Human approves this **single canonical final ZIP** and designated submitter; PA6 uses F, not later unsubmitted improvements.

**Evidence placement:** The rubric requires the real final-run transcript in the submitted ZIP. It does not specify that the transcript must be tracked by the `final` commit. Under the proposed procedure the ZIP contains the transcript and a clean clone of F contains the exact tracked build and harness that produced it. Record this provenance in the handoff. If the course's submission instructions add a tracking requirement, resolve the evidence procedure before freezing. Keep any rehearsal transcript under its actual candidate SHA.

If any final-tag check fails, stop release and report the exact failure. Fix code only under a separately human-approved replacement-release procedure and course instructions; never silently move `final`. If the team submits an honest known failure, HARNESS must name precisely what fails and why; a documented failure is not a gate pass.

## 8. Milestones, scoring and packaging checkpoints

| Proposed checkpoint (Vietnam time) | Output | Owner |
|---|---|---|
| Nov 30–Dec 1 | Lead plan review, historical evidence inventory, obtain original submitted ZIPs/logs, gate/commands/release-procedure decisions | All; Lead approves |
| Dec 1–2 | Early focused rules/commands and gate-tooling commits after authorization, truthful red/green demonstrations, CI parity; parallel incident/timeline research | Phúc gates; Trung evidence; Trọng timeline |
| Dec 3–4 | Review historical evidence in small packets. Verify three incidents across two milestones with one automated detection, two rule links and available submitted logs. Add the PA4 server test command as it becomes ready | All respective owners |
| Dec 5 | Consolidate reviewed HARNESS sections and report. Run a clean-copy rehearsal and close CI screenshot or evidence gaps in parallel with PA4 integration | Trọng composes; Phúc gates; Trung evidence |
| **Dec 6 evening** | **Internal completion.** Finish the shared build, review claims and score, obtain final approval, run the gates on `final` in a fresh copy and verify the extracted PA5 ZIP | Human approval; Phúc commands; Trọng release; Trung evidence review |
| Dec 7 by 20:00 | Submission buffer. Designated member submits approved package and verifies file/build identity and student HCMUS account | Submitter chosen by team |
| **Dec 7 22:00** | **PA5 and final-build deadline** | Team |
| **Dec 8** | **PA6 oral on submitted final build; members explain their incident/rule/gate/code evidence** | Each member |

| PA5 scoring criterion | Max | Evidence/acceptance owner |
|---|---:|---|
| 1 Rules file and its evolution | **15** | Trọng: exact full timeline, current readable rules, at least two lines linked to incidents/log; no invented historical causation |
| 2 Gates run and can fail | **25** | Phúc: fresh-final formatter/lint/tests, same every-push CI commands, red evidence per gate, authentic multi-milestone red/green Actions screenshot |
| 3 Harness self-review | **25** | Trung: >=3 actual assistant mistakes across >=2 milestones, >=1 originally detected by an automated gate, verified fix SHAs and rule/no-rule reasons |
| 4 Whole-project AI log | **20** | Trung coordinates all members: actual submitted logs preserved, append-only corrections, dated/tool/request/Changed/Rejected traceability |
| 5 Human gates | **10** | Trọng: actor/approval records, one genuine non-delegated task/log, real-secret inspection/rotation evidence if relevant |
| 6 Harness history | **5** | All: honest existing chronology and focused new commits for actual rules/gate/log changes, no rewritten retrospective history |
| **Total** | **100** | Evidence-based self-assessment, not a pre-claimed score |

- [ ] Preserve the PA4 archive with its ten-row report. The PA5 archive uses the six-row PA5 report at the same root path, with claim/evidence, Not done and its own total. If totals match, use separate PA4 and PA5 output directories and retain both required basenames. Record both archive hashes and submission destinations.
- [ ] After confirming roster/name policy, proposed PA5 filename is `24127107-24127311-24127576_<PA5-total>.zip`, IDs ascending. Submit one team ZIP using `<StudentID>@student.hcmus.edu.vn`. The actual submitted archive and its hash are the preservation source for this milestone, not a guessed HEAD.
- [ ] PA5 late penalties: under 2h −20%, 2–24h −50%, over 24h not accepted; late PA5 is a late final build. Honest scores/evidence are required; the rubric has an honesty adjustment. Obtain the current Classroom report/log template when available; it was not inspected here.

## 9. Agent workflow, review focus and open decisions

For subsequent authorized work: **Agent Plan → Lead review → Lead's bounded English prompt → Agent Code → independent Lead/peer review**. Each prompt names exact allowed paths, approved gate commands and evidence requirements. It forbids editing historical log entries, fabricating incidents/CI runs/authorship, weakening tests/lint or inventing check results. Actual requests/checks enter the AI log when they occur; no retrospective prompt reconstruction.

Review focus:

- A workflow name or a green build is not proof that a gate ran; inspect the exact run's commands, SHA and configuration revision (Phúc review task).
- A deliberate new red probe is not an old assistant failure, and a post-fix test is not proof of its original detector (Trung incident task).
- A filename/HEAD/hash mismatch is not proof of a submitted log rewrite until actual submitted bytes/content are compared; append corrections without erasing source history (Trung preservation task).
- A rule predating an incident cannot honestly be attributed to that incident; audit exact line dates and log links (Trọng timeline task).
- Final SHA/output capture and untracked release evidence need explicit provenance; never use mutable tags or claim a candidate rehearsal was run on final (Trọng release task).

### Open decisions for Lead/team review

1. Approve new formatter/linter/test commands, scope, dependencies, no-weakening policy, CI every-push coverage and safe authorized red/green demonstration procedure. No workflow change is made by this plan.
2. Confirm incident authors/detectors and obtain original red output where possible; the automatic-incident requirement and historical red Actions evidence are not currently closed. Lead's limited failed-run query found none.
3. Locate actual PA2–PA4 submitted ZIPs/logs and identify submission baselines; review substantive discrepancies already visible in Git rather than silently normalizing them away.
4. Approve two supported rule/log trace links and at least one genuinely retained human task; gather real approvals/actors instead of presenting future policy as past action.
5. Confirm PA4 revision P and descendant PA5 release candidate F share the exact product/build/config. Review assignment-specific reports and select isolated test DB resources.
6. Approve/clarify final-derived evidence placement and immutable tag protocol; select final approval actor/submitter. No tag/ZIP/submission is authorized now.
7. Confirm oral schedule/details from the actual PA6 instructions when provided. This plan uses the supplied Dec 8 date and does not invent per-member slots.

### Plan completion versus milestone completion

- [ ] Lead reviews this planning artifact; it is not a completed HARNESS.md, a gate pass, an accepted incident packet or final-build evidence.
- [ ] During implementation, collect independently reviewed contributions, exact commands/results and actual history while preserving prior submissions.
- [ ] Before final release, all seven sections, six scoring rows, real gate failures/successes, incident/rule/log/human evidence and clean final ZIP are verified or explicitly marked missing.
- [ ] Obtain explicit human instructions before any subsequent staging/commit/push/tag/branch/CI/submission operation.
