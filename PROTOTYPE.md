# ClubFlow PA#2 prototype status

**Status: Application Review screen documented and verified in isolation. The complete three-screen prototype is not finished.**

## Intended flow

The intended Executive workflow is:

1. Create Recruitment Campaign — `index.html`
2. Application Review — `review.html`
3. Interview Scheduling — `schedule.html`

Only root-level `review.html` is present in this checkout. The local `index.html` and `schedule.html` destinations are missing, so the Review page's relative navigation paths cannot yet be verified end to end. Teammate screens must be integrated before the full workflow can be evaluated.

## Open the local Review page

From the repository root, serve the static files:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000/review.html>. No npm install, build step, API, or database is required for this screen.

## Fictional Review data and behavior

The page represents **SAB Recruitment 2026** for **Student Activities Board — SAB**. Applications open October 15 and close October 30, 2026; interviews are scheduled for November 5, 2026.

The fictional list contains 8 applications from 7 unique applicants: 3 Shortlisted, 2 Rejected, and 3 Awaiting review. Nguyễn Gia Hân has two independent applications: `CF26-001` for Content Team Specialist (Shortlisted) and `CF26-002` for Event Operations Coordinator (Awaiting review). The selected details, CV metadata, motivation statement, and executive-only internal notes are visible without JavaScript.

Search, status and position filters, sorting, pagination, CSV export, and screening decisions are static controls. They do not change or save data. Export and decision buttons are disabled, and the page states these limitations. CV preview and download are unavailable; the page does not provide a fake download link.

## Confirmed checks

See [checks/review-verification.md](checks/review-verification.md) for the validator and browser results. The official W3C Nu HTML Checker reports zero errors and zero warnings. Chromium 155 through Playwright rendered the page at 360px, 768px, and 1280px with JavaScript disabled; screenshots are in `screenshots/`.

## Integration dependencies and known conflicts

- The campaign opening date differs between teammate branches: the campaign screen on `origin/Phúc` says September 15, while the scheduling screen on `origin/Trọng` and the agreed Review configuration use October 15, 2026. Review retains the agreed October 15 date.
- The scheduling screen says 8 applications are shortlisted; Review contains 3. Review's shortlist is `CF26-001` Nguyễn Gia Hân — Content Team Specialist, `CF26-003` Trần Ngọc Mai — Media & Visual Designer, and `CF26-008` Bùi Khánh Linh — Content Team Specialist. Scheduling examples must be reconciled to these records during integration.
- Teammate branches contain different root `styles.css` versions. The current local stylesheet contains the Review-scoped rules; the shared stylesheet needs a deliberate merge of every page's scoped section.
- `pa2` was created for integration from the latest `origin/main` commit `da03036d86c78f4bf3c9e99a35a569c26b06f370`. The Review PR targets this branch; it is not a claim that the full prototype is integrated.

These dependencies remain open. This document does not claim completion of the full three-screen flow.
