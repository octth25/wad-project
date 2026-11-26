# ClubFlow PA#3 mock

Run the mock from the repository root with Node.js 18 or newer. The mock uses only Node.js built-ins and the committed fictional seed.

```powershell
node mock/server.mjs
```

The server defaults to port 3001. Set `$env:PORT` to override it. Setting `$env:MOCK_MODE` before starting the process selects a response mode.

| Mode | Behavior |
|---|---|
| `normal` | Seeded data with about 150 ms response delay |
| `slow` | Same behavior with about 2 seconds of delay |
| `error` | Uniform 500 response, with sign-in available |
| `empty` | Empty lists at every JSON depth, with object endpoints still available and collection totals zero |

Restart the process to reset state or change modes. Tokens from the fixture accounts in [FRONTEND.md](../FRONTEND.md#demo-accounts) remain valid across restarts. These accounts and tokens are for local development and grading.

## Demo lifecycle

1. Sign in and use the published campaign or save and publish a working copy. Republishing retains A01 and A02. Apply to Events to demonstrate a new submission, then retry Content to see the existing A01.
2. Shortlist A01 and A02. Use the Executive clock action backed by `POST /api/demo/advance` to close applications. Review every application before confirming.
3. Generate a 20-minute draft. Moving A02 to A01's time while keeping a different interviewer and room creates a real applicant conflict. Resolve it, save and confirm.
4. Use the same clock action to reach the day after the interviews. Submit one assessment per assigned Interviewer, enter the final outcomes as Executive and publish them. Applicant results and notifications use the same application IDs.

## Run checks

Start a fresh `normal` mock first, then run the unchanged course checker in a separate terminal.

```powershell
node tools/contract-check.mjs --base http://localhost:3001 --json checks/pa3/contract-normal.json
```

The checker and [its original README](../tools/contract-check-README.md) were supplied with the PA#3 course materials and copied unchanged from the files Phúc added to the checkout. The separate HTTP integration suite launches and stops its own servers.

```powershell
node --test mock/tests/server.test.mjs
```

The API examples, role rules and error envelope live in [docs/api](../docs/api/README.md).
