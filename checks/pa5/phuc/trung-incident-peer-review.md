# PA5 peer review of Trung’s incident packet

Reviewed on December 6, 2026 at `ab0b7d35512e16d52b725b99eeb761188f6a3825`. Codex performed this evidence review at Phúc’s request under the team’s review assignment. The [packet merged in PR #47](../trung-dossier-evidence.md) matches the packet blob at `77ed5bd`.

## Findings

| Incident | What the review verified | Evidence limit |
| --- | --- | --- |
| **I-01 · PA2 Nu warnings** | The contemporaneous AI log and recorded validator check both describe five headingless statistic cards and a clean rerun. `git show 4527b0a:review.html` contains five `div` elements with the `review-stat-card` class. The semantic HTML rule at `4c74f54` predates that snapshot. [Validator record](../../review-verification.md#html-validation) · [AI log](../../../AI-LOG.md) | The committed snapshot is already corrected. The original Nu warning payload is unavailable in the packet. |
| **I-02 · PA3 C7 Retry** | `43dc102` is an ancestor of the recorded red snapshot `1d5c6ae`, which is the parent of `c76fe47`. The source changes from independent Retry handlers to `retryFailedReads` shared by all three controls. `git diff 1d5c6ae c76fe47 -- docs/api mock` is empty. The preserved browser output records exit 1 before the fix and exit 0 for all three controls after it. [Before/after record](../c7-retry-evidence.md#chromium-output-excerpts) | The fix request already described the symptom. The browser run establishes reproduction and the original detector remains unverified. |
| **I-03 · PA4 attachment header** | At `092ef40` the test asserts HTTP 200 and `application/pdf` before checking for the quoted filename. The recorded failing output shows that specific assertion rejecting the unquoted value. `123faa6` supplies the quoting fix. `git diff 092ef40 123faa6 -- server/test/uploads.test.mjs` is empty. The PA4 AI log corroborates three positive requests failing the header check before the fix. [Preserved assertion output](../trung-dossier-evidence.md#original-pa4-header-assertion-output) · [PA4 AI log](../../../AI-LOG.md#pa4--trung--authorized-pdf-downloads) | The API document at `092ef40` requires a safe filename. The committed HTTP test specifies the exact quoting. The original Codex chat was unavailable during this review. The historical TAP excerpt and pass counts are attributed to Trung’s packet. |

The evidence supports retaining all three incidents in HARNESS §5. I-03 supplies the recorded original automated detection. The three cases cover PA2, PA3 and PA4. This review inspected historical evidence and Git changes. It did not rerun Nu, Chromium or HTTP tests.

## Integration and archive follow-up

PR #47 is already in the integration history and its packet is present locally. Trung’s December 4 PA5 AI-log entry was restored verbatim from `918e12c` as an append to the existing log. The PA4 submitted ZIP log comparison remains separate because the actual submitted archive was outside this review.
