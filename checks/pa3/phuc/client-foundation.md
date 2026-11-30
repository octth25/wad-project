# PA#3 client foundation checks

November 26, 2026. Node.js v24.21.0, Vite 7.3.8 and headless Chrome, with browser requests limited to the local preview origin.

| Check | Observed result |
|---|---|
| `npm --prefix client test` | PASS, 4 tests. Relative API requests, Bearer header, structured errors, PDF response, network proxy failure and return-path checks. |
| `npm --prefix client run build` | PASS, Vite emitted the HTML, CSS and JavaScript in `client/dist/`. |
| Dev and preview proxies | PASS, `GET /api/campaign/public` returned 200 and campaign `sab-2026` through both Vite servers while the mock listened on 3001. |
| Auth navigation | PASS, four demo accounts signed in to their role homes. Checked invalid-password form retention, deep-link return with query string, reload, wrong-role denial, Back, unknown route and logout. |
| Mock response modes | PASS, normal session restore, slow loading state, error while restoring and Retry after switching back to normal, and login and profile restore in empty mode. |
| Responsive shell | PASS, login and Executive home at 360, 768 and 1280 px. No horizontal page overflow, one H1, four landmarks and at least 44 px height per standalone link and button. |
| Accessibility tree | PASS, Chrome DevTools Protocol reported the Email textbox name and main landmark on the login page. |

Nu validation and the browser walkthrough of the remaining C1–C11 screens were not run in this foundation task.
