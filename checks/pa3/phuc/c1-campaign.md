# C1 campaign checks

- Node client tests passed (6/6) and the Vite build succeeded.
- Headless Chrome verified the Content and Communications Apply links, Applicant sign-in return, loading in slow mode, retry after error mode, and the empty list in empty mode.
- At 360, 768 and 1280 px the rendered page had one H1, all required landmarks, no horizontal overflow and no standalone link below 44 px. The accessibility tree exposed the position-specific application link name. Full-page captures are in `screenshots/pa3/phuc/`.
- [Nu Html Checker](https://validator.github.io/validator/) CLI 26.11.26 (faec138) validated rendered C1 HTML with 0 errors and 0 warnings.
- The Apply destination preserves the position ID and authenticates the Applicant. The C5 submission form belongs to the Applicant feature owner.
