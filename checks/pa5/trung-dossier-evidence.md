# PA5 evidence handoff — Hoàng Quang Trung (24127576)

Collected on 2026-12-04 from `Trung` at `37e0186`. This packet supplies the Self-review and AI log evidence for Phúc's peer review and Trọng's HARNESS assembly. The checks below are historical except for the archive and Git comparisons performed during this review.

## Self-review incidents

### I-01 — PA2 Application Review statistic cards

- **Assistant output and request.** Trung's Codex-assisted Application Review used five headingless `article` elements for statistic cards in `review.html`. The contemporaneous [PA2 AI log](../../AI-LOG.md) identifies the Screen 2 build and subsequent HTML validation tasks.
- **Detector and result.** The W3C Nu HTML Checker v26.11.5 reported five “Article lacks heading” warnings. The committed [review verification record](../review-verification.md#html-validation) records the initial warning count and a rerun with zero errors and warnings. The original warning payload is unavailable in this packet.
- **Repair.** The first committed Screen 2 snapshot uses five `div.review-stat-card` elements. The warning was corrected before that snapshot, so the commit supplies the corrected HTML and recorded result. [Fix snapshot `4527b0a`](https://github.com/octth25/wad-project/commit/4527b0a1b42f1ca3fa2f7844478a9891d2815bce)
- **Rule outcome.** The existing PA2 semantic HTML and Nu verification checks already covered the issue. The fix adjusted the markup, and the snapshot has no rules-file amendment. This was a local validator check.

### I-02 — PA3 Application Review Retry recovered only one read

- **Assistant output.** Agent Code's `43dc102` implementation wired separate Retry handlers for schedule, screening list and selected detail.
- **Detector and result.** A local Playwright/Chromium run on `1d5c6ae` reproduced the failure after switching the mock from error to normal. Clicking schedule Retry recovered only `/api/schedule`. The original detector remains unverified because the fix prompt already described the symptom before that run.
- **Repair.** `c76fe47` coordinated the three failed reads. On rerun, clicking any of the three Retry controls recovered all three requests without a page reload or URL change. The fix did not require a rules-file amendment. The [full C7 record](c7-retry-evidence.md) contains the command output IDs, prompt and exact before/after excerpts.

### I-03 — PA4 CV download attachment header compatibility

- **Assistant output and request.** Agent Code implemented the Express CV route after `092ef40`. The [implementation prompt](../../brief.md#authorized-cv-downloads-implementation) asked it to retain safe attachment metadata and run the existing HTTP assertions. The first implementation used Express's default attachment header without matching the established quoted filename form.
- **Original automated detector.** The already committed [HTTP test](../../server/test/uploads.test.mjs) ran against the first uncommitted implementation using `node --test --test-reporter=tap server/test/uploads.test.mjs`. The three authorized downloads reached HTTP 200. Their header assertion failed with `ERR_ASSERTION` because the actual value was `attachment; filename=demo-cv.pdf` and the test expected `attachment; filename="demo-cv.pdf"`. The first command exited 1. The test discovered this mismatch during implementation verification. The separate planned missing-route regression is a different event.
- **Repair and rerun.** Agent Code quoted the plain filename parameter while retaining Express's Unicode handling. `123faa6` contains the corrected route and storage helper. The same focused test passed 10/10 including the parent and nine cases, and the full suite passed 53/53 on the rerun. `git diff 092ef40 123faa6 -- server/test/uploads.test.mjs` is empty. [Fix `123faa6`](https://github.com/octth25/wad-project/commit/123faa60c6bfc4e2ba73537dc3608d59266daf7c)
- **Provenance and rule outcome.** Codex chat `code`, thread `01a217eb-1abf-7b91-afcd-cd1518612a2d`, turn `01a23bf0-63d0-7740-92ad-2a3d1f1fbf33`, first failing output `exec-0b50b9d5-3276-4423-b460-e7d810206033`. See the [PA4 log entry](../../AI-LOG.md#pa4--trung--authorized-pdf-downloads). The existing PA4 rule to preserve endpoint and response shapes and keep failing regressions was sufficient. The fix introduced no rule change. This is a local automated test-gate incident, with no CI failure claim.

**Reflection for HARNESS.** Establish the test gate first, with a small end-to-end test for each shared response contract. The CV test detected a wire-level mismatch on otherwise successful HTTP requests. The C7 rerun shows why a one-button check should also assert the complete user-visible recovery.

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
