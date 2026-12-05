# Phúc’s PA5 HARNESS handoff for Trọng

The implementation branch is `Phúc`, based on PA4 `ea1af36186a518dbb0f037e3a9e042b0718a742d`. For review order, run `git log --reverse --oneline pa4..Phúc`. The local verification transcript names the checked implementation revision.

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

## Human publication after review

Run the PowerShell helper below with authenticated Git and GitHub CLI access to `octth25/wad-project`. Execute each red call first. Its output includes the finished run and failing steps. Read that output before invoking the matching green call. The SHA and branch filters identify the push run, and the green push uses the same branch with a fast-forward. [GitHub CLI run filters](https://cli.github.com/manual/gh_run_list), [run watch](https://cli.github.com/manual/gh_run_watch) and [run details](https://cli.github.com/manual/gh_run_view).

```powershell
function Publish-PA5Evidence($Branch, $Sha, $ExpectedConclusion) {
    $repo = 'octth25/wad-project'
    git push --no-follow-tags origin "${Sha}:refs/heads/$Branch"
    if ($LASTEXITCODE -ne 0) { throw "Git push failed for $Branch at $Sha" }

    $run = $null
    for ($attempt = 1; $attempt -le 40; $attempt++) {
        $run = gh run list --repo $repo --workflow ci.yml --event push --branch $Branch --commit $Sha --limit 1 --json databaseId --jq '.[0].databaseId // empty'
        if ($LASTEXITCODE -ne 0) { throw "Could not look up CI for $Sha" }
        if ($run) { break }
        Start-Sleep -Seconds 5
    }
    if (-not $run) { throw "CI run for $Sha has not appeared. Check Actions before any further push." }

    gh run watch $run --repo $repo
    if ($LASTEXITCODE -ne 0) { throw "Could not watch run $run" }
    $runJson = gh run view $run --repo $repo --json headSha,status,conclusion,url,jobs
    if ($LASTEXITCODE -ne 0) { throw "Could not read run $run" }
    $result = $runJson | ConvertFrom-Json
    $result | Select-Object headSha, status, conclusion, url
    $result.jobs | Select-Object name, conclusion
    if ($result.headSha -ne $Sha -or $result.status -ne 'completed' -or $result.conclusion -ne $ExpectedConclusion) {
        throw "Unexpected CI result for $Sha. Inspect the run before proceeding."
    }
    if ($ExpectedConclusion -eq 'failure') {
        gh run view $run --repo $repo --log-failed
        if ($LASTEXITCODE -ne 0) { throw "Could not retrieve the failed log for run $run" }
    }
}
```

### Formatter evidence

```powershell
Publish-PA5Evidence 'codex/pa5-evidence-format' '6537c6705337e3d2b3fac3f750eb39de061abdca' 'failure'
```

After the Formatter job reports `client/src/features/auth/paths.js` as unformatted, publish its correction.

```powershell
Publish-PA5Evidence 'codex/pa5-evidence-format' '96f4be3f9934e5cd185cb1d1d5383a0e72b4a8ed' 'success'
```

### ESLint evidence

```powershell
Publish-PA5Evidence 'codex/pa5-evidence-lint' '29fda7ebdc04a744f9fe7ee455760dffde806661' 'failure'
```

After the ESLint job reports `pa5LintProbe` under `no-unused-vars`, publish its correction.

```powershell
Publish-PA5Evidence 'codex/pa5-evidence-lint' 'f979b6588378e425a83c46ea0bb662a4091e6774' 'success'
```

### Test evidence

```powershell
Publish-PA5Evidence 'codex/pa5-evidence-test' '66a3119090425829134eaa38e05414c7556c98bc' 'failure'
```

After the Client, mock, and PA4 HTTP tests job reports the Apply link assertion failure, publish its correction.

```powershell
Publish-PA5Evidence 'codex/pa5-evidence-test' 'a277fc62554b74f68b6181b953564e6b7c862c3c' 'success'
```

## Pending for HARNESS and release

- **New GitHub Actions runs and URLs** are pending human publication. Save both run URLs, the exact head SHAs and the job outcomes for each pair before adding them to HARNESS.
- **`checks/ci-runs.png`** is pending those runs. Capture the actual Actions history with the red and corrected runs identifiable alongside verified earlier milestone runs.
- **Final-tag verification and `checks/gates-final.txt`** are pending the approved `final` revision and a fresh checkout of that tag. The local runs in this handoff verify the member branch and evidence commits. Trọng is the coordinator for root `HARNESS.md` and the release evidence.
