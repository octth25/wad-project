# PA5 evidence handoff — Hoàng Quang Trung (24127576)

Collected on 2026-12-04 from `Trung` at `37e0186`. This packet supplies the Self-review and AI log evidence for Phúc's peer review and Trọng's HARNESS assembly. The checks below are historical except for the archive and Git comparisons performed during this review.

## Self-review incidents

### I-01 — PA2 Application Review statistic cards

- **Assistant output and request.** Trung's Codex-assisted Application Review used five headingless `article` elements for statistic cards in `review.html`. The contemporaneous [PA2 AI log](../../AI-LOG.md) identifies the Screen 2 build and subsequent HTML validation tasks.
- **Detector and result.** The W3C Nu HTML Checker v26.11.5 reported five “Article lacks heading” warnings. The committed [review verification record](../review-verification.md#html-validation) records the initial warning count and a rerun with zero errors and warnings. The original warning payload is unavailable in this packet.
- **Repair.** `4527b0a`, the first Screen 2 commit, contains the fix using five `div.review-stat-card` elements. The pre-fix warnings are recorded in the verification report and AI log. Git first records the corrected markup in this commit. [Commit containing the fix `4527b0a`](https://github.com/octth25/wad-project/commit/4527b0a1b42f1ca3fa2f7844478a9891d2815bce)
- **Rule outcome.** The existing PA2 semantic HTML and Nu verification checks already covered the issue. The fix adjusted the markup, and the snapshot has no rules-file amendment. This was a local validator check.

### I-02 — PA3 Application Review Retry recovered only one read

- **Assistant output.** Agent Code's `43dc102` implementation wired separate Retry handlers for schedule, screening list and selected detail.
- **Detector and result.** A local Playwright/Chromium run on `1d5c6ae` reproduced the failure after switching the mock from error to normal. Clicking schedule Retry recovered only `/api/schedule`. The original detector remains unverified because the fix prompt already described the symptom before that run.
- **Repair.** `c76fe47` coordinated the three failed reads. On rerun, clicking any of the three Retry controls recovered all three requests without a page reload or URL change. The fix did not require a rules-file amendment. The [full C7 record](c7-retry-evidence.md) contains the command output IDs, prompt and exact before/after excerpts.

### I-03 — PA4 CV download attachment header compatibility

- **Assistant output and request.** Agent Code implemented the Express CV route after `092ef40`. The [implementation prompt](../../brief.md#authorized-cv-downloads-implementation) asked it to retain safe attachment metadata and run the existing HTTP assertions. The first implementation used Express's default attachment header without matching the established quoted filename form.
- **Original automated detector.** `092ef40` committed the [HTTP test](../../server/test/uploads.test.mjs) while the CV route was still missing. The test then ran against Agent Code's first uncommitted route using `node --test --test-reporter=tap server/test/uploads.test.mjs`. The three authorized downloads reached HTTP 200 and passed the PDF media-type assertion before failing the attachment header assertion. That run discovered the mismatch and exited 1.
- **Repair and rerun.** Agent Code quoted the plain filename parameter while retaining Express's Unicode handling. `123faa6` contains the corrected route and storage helper. The same focused test passed 10/10 including the parent and nine cases, and the full suite passed 53/53 on the rerun. `git diff 092ef40 123faa6 -- server/test/uploads.test.mjs` is empty. [Fix `123faa6`](https://github.com/octth25/wad-project/commit/123faa60c6bfc4e2ba73537dc3608d59266daf7c)
- **Provenance and rule outcome.** Codex chat `code`, thread `01a217eb-1abf-7b91-afcd-cd1518612a2d`, turn `01a23bf0-63d0-7740-92ad-2a3d1f1fbf33`, first failing output `exec-0b50b9d5-3276-4423-b460-e7d810206033`. See the [PA4 log entry](../../AI-LOG.md#pa4--trung--authorized-pdf-downloads). The existing PA4 rule to preserve endpoint and response shapes and keep failing regressions was sufficient. The fix introduced no rule change. This is a local automated test-gate incident, with no CI failure claim.

#### Original PA4 header assertion output

The original local TAP output reports `not ok 1 - Executive downloads A01` with `ERR_ASSERTION`. The excerpt below is from that command's assertion output. HTTP 200 is established by the test's preceding status assertion and Agent Code's same-turn report.

```text
The input did not match the regular expression /^attachment;\s*filename="demo-cv\.pdf"(?:;|$)/i. Input:

'attachment; filename=demo-cv.pdf'
```

## Trung's contribution for HARNESS.md

**Team row.** Hoàng Quang Trung (24127576) — PA2 Application Review prototype and responsive verification. PA3 Applicant submission and application history, Executive screening and final results (C5/C6/C7/C11). PA4 Express applications, CVs, screening and results. PA5 incident evidence and peer review of the rules timeline and release evidence.

**5. Self-review**

| Milestone | Assistant mistake and observed check | Fix and rule outcome |
|---|---|---|
| PA2 | The Application Review prototype used five headingless `article` elements for statistic cards. W3C Nu reported five warnings. The recorded rerun had zero errors and warnings. | The first Screen 2 commit `4527b0a` contains the fix using five `div` cards. The pre-fix warnings are recorded in the verification report. The existing semantic HTML and Nu verification rules already covered the issue. [Verification record](checks/review-verification.md#html-validation) |
| PA3 | C7 handled Retry separately for each read. A browser reproduction recovered only the schedule, leaving the screening list and A01 detail failed. The original detector is unverified. | `c76fe47` coordinates failed reads so any Retry button recovers all three without a page reload. The change was local to screen recovery and needed no new rule. [Before-and-after output](checks/pa5/c7-retry-evidence.md) |
| PA4 | The first Express CV handler returned HTTP 200 with an unquoted attachment filename. The already committed automated HTTP test detected the mismatch during implementation and exited 1. | `123faa6` restored the quoted form while preserving Unicode handling. The unchanged focused tests passed 10/10 and the full suite passed 53/53 on rerun. The existing response-compatibility and regression rule was sufficient. [Original assertion output](checks/pa5/trung-dossier-evidence.md#original-pa4-header-assertion-output) |

**7. What we would change.** Establish the test gate first, with a small end-to-end test for each shared response contract. The CV test detected a header mismatch despite successful HTTP status codes. The C7 rerun shows why the browser check should assert recovery of every affected read after a single click. Make those checks part of the regular test command as soon as the corresponding flows exist.

The evidence links in this contribution are relative to the repository root, where Trọng assembles `HARNESS.md`.

## AI log preservation

Read the ZIP entries directly as bytes. For each local PA3 copy, checked the packed `.git/HEAD` and its named ref, hashed the ZIP and its `wad-project/AI-LOG.md` entry, and compared the log with the corresponding Git snapshot. Also compared both log entries with the exact bytes of the pre-PA5 working log.

| Local copy | Packed revision | ZIP SHA-256 | Log bytes and SHA-256 | Observation |
|---|---|---|---|---|
| Project folder `24127107-24127311-24127576_95.zip` | `6c2731435aa61fda8003320471a6a0dfb162958e` | `57e34ef335dded4d305cf5a7ee9cb0e6469ff4867f8aa653151a8b89538e0ea6` | 80,262 · `63900f6cb2507b69632d7a9c0976667b80c4910d831d1c47086f22113847ed92` | Matches its packed Git snapshot after CRLF/LF normalization. Exact byte prefix of the 94,816-byte pre-PA5 working log. |
| `PA3 ZIP backup`, same filename | `844b55adc161817f6501609736173f7254bc189a` | `3b21fb175165948812d904fa07dd5ef69f3a791a5974295e1983f3d8a428f541` | 78,473 · `ad3b866f8e24cc0f7811e3629ce21cc58fb4e393888ac093a3853bfca7bce93d` | Matches its own packed Git snapshot after CRLF/LF normalization. Differs from the current prefix even after normalization. |

The two tracked versions differ by one historical sentence and a new entry. In the earlier copy, the November 29 C7 entry says “Phase 2 remains queued.” The later copy says “Phase 2 was completed subsequently on `pa3`.” It also appends the Phase 2 release and ZIP verification entry. This provenance note preserves both readings without replacing either historical entry. [Git comparison](https://github.com/octth25/wad-project/compare/844b55a...6c27314)

| Milestone | Evidence available | What is still needed |
|---|---|---|
| PA2 | Git log snapshot `origin/pa2:AI-LOG.md`, blob `2ce3d085f96aa78cfcfe53295ec57929fd005b87`. Git history includes deletion `aa4ee73` and consolidation `31ae87a`. | Actual submitted ZIP or confirmed original log. Compare its entries with the current log before claiming preservation. |
| PA3 | Two local ZIP copies with distinct hashes and packed revisions. | Submission receipt or original download hash identifying which copy was actually submitted. |
| PA4 | `37e0186:AI-LOG.md`, blob `442d1f56d78cbabdc8d8a3d23f27ce156a97d454`, integrated by PA4 PR #43. | Actual submitted PA4 ZIP. Check whether its log is an exact byte prefix of the PA5 release log and record any intervening changes. |

The archive hashes distinguish local copies. They do not establish what Classroom received. The reviewer can verify the recorded incidents now and complete submission provenance when the original artifacts are available.

### Drive archive follow-up — 2026-12-04

Downloaded the PA2 and PA3 ZIPs from the team's shared Drive, hashed each archive and read only the relevant ZIP entries for this comparison. In each ZIP, `wad-project/AI-LOG.md` matches the Git log at the packed revision after normalizing line endings. The original entry bytes of both archives are exact prefixes of the current root log.

| Drive copy | Packed revision | Archive SHA-256 | AI log bytes and SHA-256 |
|---|---|---|---|
| [PA2 ZIP, self-assessed 91](https://drive.google.com/file/d/1DVM4LtbMV2LU6tsspZPFNhYlUbxYnQZN/view) | `1d5d1cea908a96ff4665f501ab7bf383254d553e` | `775c71def2a35f9c8307e8dae72cbeba9a434a977fee881ae1ec3d39c097a9fd` | 38,212 · `2f4817da5260cca496d167f6568d5d3646c081bb1dfc432ef03b5ce33ec23e29` |
| [PA3 ZIP, self-assessed 95](https://drive.google.com/file/d/1CzXQ5TJueRlVGqtKPEhVWkWJQdNw2Ru2/view) | `6c2731435aa61fda8003320471a6a0dfb162958e` | `57e34ef335dded4d305cf5a7ee9cb0e6469ff4867f8aa653151a8b89538e0ea6` | 80,262 · `63900f6cb2507b69632d7a9c0976667b80c4910d831d1c47086f22113847ed92` |

The PA3 Drive ZIP has the same SHA-256 as the Project-folder copy. The earlier `844b55a` ZIP is the distinct local backup. Confirm the Drive copies against the original Classroom attachments or the submitter's records before treating them as submitted copies. The [PA4 Drive folder](https://drive.google.com/drive/folders/1DTvPY4XB0qNfLhSI8d81V94NGo_TKG3V) contained the plan, rubric, project brief and checker materials on December 4. PA4 archive comparison remains pending.

### Rule links for the timeline reviewer

These links record which rules the reviews exercised and when the rules existed. They do not attribute a historical rule change to a later incident.

- **I-01, PA2 semantic HTML.** `4c74f54` added the semantic HTML rule on November 6, before the November 7 review. The Nu warning and markup fix are documented in the [PA2 review record](../review-verification.md#html-validation).
- **I-02, PA3 client integration boundary.** `9f6d315` added the explicit restriction on changing `docs/api/` or `mock/` during client implementation. The [C7 Retry prompt and review](c7-retry-evidence.md) independently record that scoped client repair. The rule guards the edit boundary, and the Retry fix adds no rule about request coordination.
- **I-03, PA4 response compatibility and regressions.** `5a0af97` added “Keep the established endpoint and response shapes. Commit contract changes and executable failing regressions before implementing behavior.” The December 3 CV check exercised that existing rule by keeping the committed header assertion and correcting the Express response. [PA4 CV log](../../AI-LOG.md#pa4--trung--authorized-pdf-downloads)
