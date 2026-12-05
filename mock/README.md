# ClubFlow PA#3 mock

Run the mock from the repository root with Node.js 18 or newer. The mock uses only Node.js built-ins and the committed fictional seed.

```powershell
node mock/server.mjs
```

The server defaults to port 3001. Set `$env:PORT` to override it. Setting `$env:MOCK_MODE` before starting the process selects a response mode.

| Mode     | Behavior                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------- |
| `normal` | Seeded data with about 150 ms response delay                                                      |
| `slow`   | Same behavior with about 2 seconds of delay                                                       |
| `error`  | Uniform 500 response, with sign-in available                                                      |
| `empty`  | Empty lists at every JSON depth, with object endpoints still available and collection totals zero |

Restart the process to reset state or change modes. Tokens from the fixture accounts in [FRONTEND.md](../FRONTEND.md#demo-accounts) remain valid across restarts. These accounts and tokens are for local development and grading.

The default startup scenario is `seeded`, with the published campaign and records A01 and A02 for direct-route checks and the course checker. Start the following scenario once for the create-to-results demonstration:

```powershell
$env:MOCK_SCENARIO = "first-run"
$env:MOCK_MODE = "normal"
node mock/server.mjs
```

There is no campaign or application initially. Sign in as Executive and save, preview and publish the first campaign before configuring interviews. The virtual date starts on October 16, 2026. Use October 15 through October 30 for the campaign and retain the November 5 interview date to follow the shared demo timeline. With Content and Communications in the campaign, the Applicant can submit them in that order to create A01 and A02. Use the Executive clock action to transition without restarting the server. Clear the scenario variable or set it back to `seeded` before running the course checker in a separate session.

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
