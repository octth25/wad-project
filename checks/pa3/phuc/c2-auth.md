# C2 sign-in checks

- Node client tests passed (8/8) and the Vite build succeeded.
- Headless Chrome verified four demo accounts and role homes, field messages, retention after invalid credentials, a single login request on duplicate submit, deep-link return including query string, reload, sign-out, wrong-role denial, browser Back, and not-found.
- The Chromium run exercised normal, slow, error and empty modes, including Retry after restarting the mock in normal mode.
- The login page passed the horizontal overflow, target size, visible label, landmark and H1 checks at 360, 768 and 1280 px. The Chrome accessibility tree reported the Email textbox name. Captures are in `screenshots/pa3/phuc/`.
- [Nu Html Checker](https://validator.github.io/validator/) CLI 26.11.26 (faec138) validated the rendered login and Executive home with 0 errors and 0 warnings.
