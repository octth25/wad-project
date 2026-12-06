# PA5 GitHub Actions gate evidence for Trọng

All six workflow runs completed on December 6, 2026. Each red SHA was pushed first. Its Actions run finished with the expected failure before the green correction was pushed to the same branch. Each green run passed all four jobs.

| Gate | Evidence branch | Red run and exact head SHA | Green run and exact head SHA |
| --- | --- | --- | --- |
| Formatter | `codex/pa5-evidence-format` | [#40](https://github.com/octth25/wad-project/actions/runs/47639980915) · `6537c6705337e3d2b3fac3f750eb39de061abdca` | [#43](https://github.com/octth25/wad-project/actions/runs/47640209939) · `96f4be3f9934e5cd185cb1d1d5383a0e72b4a8ed` |
| ESLint | `codex/pa5-evidence-lint` | [#41](https://github.com/octth25/wad-project/actions/runs/47639984166) · `29fda7ebdc04a744f9fe7ee455760dffde806661` | [#44](https://github.com/octth25/wad-project/actions/runs/47640212691) · `f979b6588378e425a83c46ea0bb662a4091e6774` |
| Tests | `codex/pa5-evidence-test` | [#42](https://github.com/octth25/wad-project/actions/runs/47639987741) · `66a3119090425829134eaa38e05414c7556c98bc` | [#45](https://github.com/octth25/wad-project/actions/runs/47640216058) · `a277fc62554b74f68b6181b953564e6b7c862c3c` |

## Job conclusions

| Run | Formatter | ESLint | Client, mock, and PA4 HTTP tests | Legacy build |
| --- | --- | --- | --- | --- |
| [#40](https://github.com/octth25/wad-project/actions/runs/47639980915) | failure | success | success | success |
| [#43](https://github.com/octth25/wad-project/actions/runs/47640209939) | success | success | success | success |
| [#41](https://github.com/octth25/wad-project/actions/runs/47639984166) | success | failure | success | success |
| [#44](https://github.com/octth25/wad-project/actions/runs/47640212691) | success | success | success | success |
| [#42](https://github.com/octth25/wad-project/actions/runs/47639987741) | success | success | failure | success |
| [#45](https://github.com/octth25/wad-project/actions/runs/47640216058) | success | success | success | success |

## Red job output

### Formatter

[Failed job](https://github.com/octth25/wad-project/actions/runs/47639980915/job/146051910533)

```text
2026-12-06T10:43:56.5162145Z [warn] client/src/features/auth/paths.js
2026-12-06T10:43:58.8886079Z ##[error]Process completed with exit code 1.
```

### ESLint

[Failed job](https://github.com/octth25/wad-project/actions/runs/47639984166/job/146051920087)

```text
2026-12-06T10:44:00.3987063Z ##[error]  8:7  error  'pa5LintProbe' is assigned a value but never used  no-unused-vars
2026-12-06T10:44:00.5039336Z ##[error]Process completed with exit code 1.
```

### Tests

[Failed job](https://github.com/octth25/wad-project/actions/runs/47639987741/job/146051931727)

```text
2026-12-06T10:44:09.2633021Z # Subtest: each Apply link targets its own position
2026-12-06T10:44:09.2708734Z not ok 12 - each Apply link targets its own position
2026-12-06T10:44:09.2773026Z     + '/positions/content/apply-probe'
2026-12-06T10:44:09.2777802Z   actual: '/positions/content/apply-probe'
2026-12-06T10:44:09.8142501Z # fail 1
2026-12-06T10:45:09.7266709Z npm --prefix server test: exit 0
2026-12-06T10:45:09.7387354Z ##[error]Process completed with exit code 1.
```

The tests probe's green run passed 28 client tests, 3 mock tests and 75 PA4 server tests. The evidence branch has the original test baseline. The integrated release rehearsal passed 77 server tests. [Fresh-copy rehearsal transcript](final-copy-rehearsal.txt).

## Screenshot index

[Full-page GitHub Actions capture](../../ci-runs.png), 2545 × 2273 pixels. It retains the page's newest-first order, including PA5 green runs #43–45 above red runs #40–42. Earlier rows include the PA4 release at [run #36](https://github.com/octth25/wad-project/actions/runs/47525036973) and PA3's “Finish PA3” at [run #25](https://github.com/octth25/wad-project/actions/runs/46347580836). The capture was taken from the authenticated [repository Actions page](https://github.com/octth25/wad-project/actions) on December 6, 2026 after all six runs completed.
