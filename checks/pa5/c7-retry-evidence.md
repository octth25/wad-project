# PA5 self-review evidence: PA3 C7 Retry

Evidence collected on 2026-12-01 on `Trung` at `83e775a`. The recorded runs below are from 2026-11-29. No browser run was repeated for this evidence collection.

## Original output and fix

- **2026-11-26:** Codex Agent Code implemented the Executive Application Review in `43dc1026b2bb4e3a88346f1093b449b074fea609`. `ReviewPage.jsx` passed `schedule.retry` to the schedule error, `ReviewList.jsx` used its own `retry`, and `ReviewDetail.jsx` used `read.retry`. On the A01 detail route, one click could leave the other failed reads in error. [Original prompt](../../brief.md#november-26-2026--c7-executive-application-review) · [Original AI log](../../AI-LOG.md#november-26-2026--c7-executive-application-review-43dc102)
- **2026-11-29:** Hoàng Quang Trung committed the Agent Code fix as `c76fe4787ba24d63b286ee9c86dba36be5759047`. `ReviewPage.jsx` coordinates failed schedule, list and selected-detail reads through `retryFailedReads`. Successful and pending reads are left alone, and detail 403/404 does not trigger another request. [Fix prompt](../../brief.md#november-29-2026--c7-retry-and-documentation-phase-1) · [Fix AI log](../../AI-LOG.md#november-29-2026--c7-coordinated-retry-base-1d5c6ae)

## Chromium output excerpts

Source is the Codex chat `code`, thread `01a217eb-1abf-7b91-afcd-cd1518612a2d`, turn `01a226d4-75ab-7de3-a952-bca1c3a32d07`. The turn records Agent Code running `clubflow-c7-retry.cjs` using Playwright and headless Chromium. It opened `/executive/applications/A01` with the mock in error mode, restarted only the mock on the same port in normal mode, then clicked Retry on the existing page. The three reads were `/api/schedule`, `/api/screening` and `/api/applications/A01`.

### Before the fix

Base `1d5c6ae1409681a43bcbdddd5d155fa7051b7f6e`. Tool output `exec-f73aa404-9e78-48a5-b9ea-41a8cf292ddf`, exit `1`.

```text
Error: schedule click recovered {"/api/schedule":1}; expected all three
```

### After the fix

Fixed working tree later committed as `c76fe47`. Tool output `exec-499177db-24ee-4248-aa81-d1b652a12009`, exit `0`. The final run includes the three lines below.

```text
PASS schedule Retry: three initial 500s, three retry 200s (one per read), list and A01 visible, schedule loaded with editing enabled, no reload or URL change
PASS list Retry: three initial 500s, three retry 200s (one per read), list and A01 visible, schedule loaded with editing enabled, no reload or URL change
PASS detail Retry: three initial 500s, three retry 200s (one per read), list and A01 visible, schedule loaded with editing enabled, no reload or URL change
```

## Claim for the PA5 dossier

C7 is a PA3 assistant-error incident with verified before/after browser output and a fix commit. The fix prompt already described the issue before the recorded red run. The automated run therefore establishes reproduction before the fix. The original detector is unverified, so C7 does not yet count toward the rubric's incident originally caught by an automated gate. The cited runs were local and supply no CI evidence.

The fix commit has no `AGENTS.md` change. The regression check focused on coordination among three reads on this screen, so the dossier can describe the check and fix without attributing a rules-file amendment to the incident.
