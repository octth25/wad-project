# Phúc’s PA5 HARNESS handoff for Trọng

The original gate work was developed on `Phúc` from PA4 base `ea1af36186a518dbb0f037e3a9e042b0718a742d` through `5a98267c37499e7a1413ba33060b30ccb0bb1dc5`. The local verification transcript names the checked implementation revision. The published evidence and integrated rehearsal are recorded below.

## The gates

| Gate | Exact command from the repository root | Introducing commit | Local red | Local green |
| --- | --- | --- | --- | --- |
| Prettier 3.10.2 | `npm run format:check` | `e373cbb1e07a00392a871d20bdfb2fa463dbe59a` | `6537c6705337e3d2b3fac3f750eb39de061abdca` · exit 1, one file failed | `96f4be3f9934e5cd185cb1d1d5383a0e72b4a8ed` · exit 0 |
| ESLint 9.39.5 | `npm run lint` | `47d5fd9bde56234c4f786882a87b0a396572f6df` | `29fda7ebdc04a744f9fe7ee455760dffde806661` · exit 1, one `no-unused-vars` error | `f979b6588378e425a83c46ea0bb662a4091e6774` · exit 0 |
| Node’s built-in test runner | `npm run test:all` | `6bea085c657d34e66dd64baa18269b41a870bbec` | `66a3119090425829134eaa38e05414c7556c98bc` · exit 1, existing Apply link assertion failed | `a277fc62554b74f68b6181b953564e6b7c862c3c` · exit 0, client 28/28, mock 3/3, PA4 HTTP/server 75/75 |

All three commands ran locally. The three evidence branches start at CI wiring commit `32af11e6e35a4f039526b4a291e5a8856b890ff4`. Each red changes one source file and each green restores the same tracked tree as the branch point. These were deliberate gate demonstrations. The test probe changed the Apply path returned by the client and kept the existing assertions intact. During the red test the mock and PA4 suites still ran and passed. [Local outputs and exit codes](local-gates.txt).

The formatter checks the maintained files it supports in `client/`, `server/`, `mock/`, `scripts/`, the workflow and listed root configuration and guides. The root PA2 prototype, legacy workspaces, API-contract Markdown, lockfiles, generated output and captured evidence are outside its scope. `AI-LOG.md` is explicitly ignored. Its hash was identical before and after the separate baseline-format commit `26aecacf9c46761fa8e3cd480a187cb2bcf5ab52`.

ESLint checks JavaScript and JSX in the client, mock, Express server and harness script with browser or Node globals as appropriate. It fails on warnings. The React plugin counts JSX references as uses. `no-unused-vars` allows rest-sibling bindings used to omit a property. Four documented line-level `no-control-regex` exceptions retain the existing checks that deliberately reject ASCII control characters in filenames or return paths. ESLint 9 is pinned to retain Node 22.12 compatibility and support the React plugin. npm reported its deprecation during install.

The CI file schedules independently runnable Formatter, ESLint and Client, mock, and PA4 HTTP tests jobs on every push and on pull requests targeting `main`. The tests job provisions a PostgreSQL 17 service. The existing workspace build remains a fourth job. The demonstrated local entry point is the root npm command for each gate. The initial CI commit `f378e78` put the dynamic PostgreSQL port in job-level environment. GitHub’s workflow parser rejected that use of the `job` context. The follow-up CI commit moves the expression to the test step and passes the local parser check. [Workflow source](../../../.github/workflows/ci.yml), [GitHub Actions context availability](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#context-availability) and [Actions runs](https://github.com/octth25/wad-project/actions).

## How to run them

From a fresh checkout with Node 22.12 or later and an isolated PostgreSQL 17 database, install from all three lockfiles.

```sh
npm ci --ignore-scripts
npm --prefix client ci --ignore-scripts
npm --prefix server ci --ignore-scripts
```

Create an empty database dedicated to tests, such as `clubflow_pa5_test`. Give its test role permission to create schemas there. Set `TEST_DATABASE_URL` in the shell to that database. In PowerShell use `$env:TEST_DATABASE_URL = 'postgresql://USER:PASSWORD@127.0.0.1:5432/clubflow_pa5_test'` with your local credentials. In Bash use `export TEST_DATABASE_URL='postgresql://USER:PASSWORD@127.0.0.1:5432/clubflow_pa5_test'`. Keep credentials in the local environment.

```sh
npm run format:check
npm run lint
npm run test:all
```

The root runner requires `TEST_DATABASE_URL` explicitly and prints each child command and exit code. It runs `npm --prefix client test`, `node --test mock/tests/server.test.mjs` and `npm --prefix server test`. The server tests migrate isolated schemas and use temporary uploads. They supply their own JWT secret. A separate demo database, demo seed, or running Express instance is unnecessary for these commands. To run the PA4 demo, see [BACKEND.md](../../../BACKEND.md) and [server/.env.example](../../../server/.env.example).

Verified locally on Windows x64 with Node `22.23.5`, npm `11.19.0` and PostgreSQL `17.12`. All three clean installs exited 0. Root npm audit reported five high-severity findings in the existing workspace dependency tree (`@prisma/config`, `deepmerge-ts`, `effect`, `prisma`, and `zod`). Their package versions and integrity hashes match the PA4 base. The client and server installs each reported zero advisories at the time of the check.

## Published GitHub Actions evidence

The three evidence branches were published red first on December 6, 2026. Each red run finished before its green correction was pushed to the same branch.

- **Formatter** · **Deliberate CI probe:** [Red #40](https://github.com/octth25/wad-project/actions/runs/47639980915) `6537c67` → [green #43](https://github.com/octth25/wad-project/actions/runs/47640209939) `96f4be3`. `npm run format:check` exited 1 for `client/src/features/auth/paths.js`. All four jobs passed on the green correction.
- **ESLint** · **Deliberate CI probe:** [Red #41](https://github.com/octth25/wad-project/actions/runs/47639984166) `29fda7e` → [green #44](https://github.com/octth25/wad-project/actions/runs/47640212691) `f979b65`. `npm run lint` exited 1 for `pa5LintProbe` (`no-unused-vars`). All four jobs passed on the green correction.
- **Tests** · **Deliberate CI probe:** [Red #42](https://github.com/octth25/wad-project/actions/runs/47639987741) `66a3119` → [green #45](https://github.com/octth25/wad-project/actions/runs/47640216058) `a277fc6`. `npm run test:all` exited 1 on the existing Apply link assertion. Mock and PA4 server tests still passed. All four jobs passed on the green correction.

The [Actions evidence index](ci-runs.md) includes the full head SHAs, job conclusions and failing log excerpts. The [full-page Actions capture](../../ci-runs.png) shows PA3, PA4 and PA5, including all six probe runs.

## Final-tag fresh-copy verification

The [fresh-copy rehearsal](final-copy-rehearsal.txt) on `fe912ce3ddc2eb3478e972fcc27e3acf2779c50d` passed all three gates on December 6. Test totals were 28 client, 3 mock and 77 PA4 server with dedicated PostgreSQL 17.12. The green test-probe commit used the earlier 75-server-test baseline.

Keep `HARNESS.md` outside `format:check` for this release. The regular formatter passes on the integration candidate. A separate direct Prettier check of `HARNESS.md` reported formatting changes, so including it now would introduce a new scope and a reformat of the assembled dossier during release review.

**Pending release verification.** GitHub did not have an approved `final` tag as of this handoff. Trọng can run the following from PowerShell 7 once the tag is published. Set `TEST_DATABASE_URL` to a dedicated empty PostgreSQL 17 test database before running. The transcript stays outside the fresh checkout until it is copied into the release folder.

```powershell
$verifyCopy = Join-Path ([IO.Path]::GetTempPath()) ('clubflow-final-' + [guid]::NewGuid())
$transcript = Join-Path (Split-Path -Parent $verifyCopy) ((Split-Path -Leaf $verifyCopy) + '-gates.txt')
if (-not $env:TEST_DATABASE_URL) { throw 'Set TEST_DATABASE_URL to the dedicated test database.' }

git clone --no-tags https://github.com/octth25/wad-project.git $verifyCopy
if ($LASTEXITCODE -ne 0) { throw 'Could not clone the repository.' }
git -C $verifyCopy fetch origin 'refs/tags/final:refs/tags/final'
if ($LASTEXITCODE -ne 0) { throw 'The approved final tag is unavailable.' }
git -C $verifyCopy switch --detach 'refs/tags/final'
if ($LASTEXITCODE -ne 0) { throw 'Could not check out final.' }

Push-Location $verifyCopy
try {
    "Final commit: $(git rev-parse HEAD)" | Set-Content -LiteralPath $transcript -Encoding utf8
    "Run started: $(Get-Date -Format o)" | Add-Content -LiteralPath $transcript
    & node --version 2>&1 | Add-Content -LiteralPath $transcript
    & npm.cmd --version 2>&1 | Add-Content -LiteralPath $transcript
    $commands = @(
        @{ ArgList = @('ci', '--ignore-scripts') },
        @{ ArgList = @('--prefix', 'client', 'ci', '--ignore-scripts') },
        @{ ArgList = @('--prefix', 'server', 'ci', '--ignore-scripts') },
        @{ ArgList = @('run', 'format:check') },
        @{ ArgList = @('run', 'lint') },
        @{ ArgList = @('run', 'test:all') }
    )
    $failed = $false
    foreach ($command in $commands) {
        $npmArguments = $command.ArgList
        ('> npm ' + ($npmArguments -join ' ')) | Add-Content -LiteralPath $transcript
        & npm.cmd @npmArguments 2>&1 | Tee-Object -FilePath $transcript -Append
        $code = $LASTEXITCODE
        "Exit: $code" | Add-Content -LiteralPath $transcript
        if ($code -ne 0) { $failed = $true }
    }
    Write-Output $transcript
    if ($failed) { throw 'At least one command failed. Retain the transcript for review.' }
} finally {
    Pop-Location
}
```

Record the PostgreSQL version used and copy the output into `checks/gates-final.txt` in the release folder. The approved tag should still resolve to the checked commit. Trọng coordinates the final archive and release sign-off.
