# C4, C8–C9 and C10 self-check evidence (Nguyễn Hải Trọng — 24127311)

November 27, 2026. Node.js v24.21.0, Vite 7.3.8, `mock/server.mjs` (password `wad-hcmus2026`), headless Chrome (`deviceScaleFactor: 1`), and live W3C Nu HTML Checker (`https://validator.w3.org/nu/?out=json`).

## Summary of checks

| Check | Observed result |
|---|---|
| `git diff -- docs/api mock` | **PASS** — Empty diff (`0` edits to contract or mock). |
| `npm --prefix client test` | **PASS** — `22/22` unit tests passed (`0` failures), including 4 new tests in `client/tests/trong-features.test.js` covering C4, C8–C9, and C10 API endpoints and assessment validation boundaries. |
| `npm --prefix client run build` | **PASS** — Vite transformed `92` modules and emitted `client/dist/index.html`, `client/dist/assets/index-nNsrhCVP.css` (`22.79 kB`), and `client/dist/assets/index-BgSlG_iV.js` (`344.38 kB`). |
| Role homes & cross-screen handoffs | **PASS** — `/executive` rendered `Thiết lập phỏng vấn` (`/executive/interview-setup`) and `Lịch phỏng vấn` (`/executive/schedule`); `/executive/applications` (C7) rendered the enabled `Chuyển sang lập lịch phỏng vấn` link to `/executive/schedule`; `/interviewer` rendered `Lịch phỏng vấn được phân công` (`/interviewer/interviews`). |
| C4 (`/executive/interview-setup`) | **PASS** — Loaded `GET /api/interview-setup` + published positions via `GET /api/campaign` (rendering full position titles including `"Chuyên viên Điều phối Truyền thông và Hoạt động Sinh viên (events)"` and supporting `MOCK_SCENARIO=first-run`). Verified read-only locked state immediately on mount after C9 confirmation (`locked: true`), `0` counts in `empty` mode, `error` + `Retry` recovery without page reload, and `slow` loading state. |
| C8–C9 (`/executive/schedule`) | **PASS** — Verified `POST /api/schedule/generate` (2 `Proposed` rows `A01`, `A02`), `POST /api/schedule/save`, `POST /api/schedule/confirm` (`Confirmed` read-only state disabling edit/assign/save/regenerate controls), `slow` loading state, `error` + `Retry` without page reload, and `empty` mode (`0` counts across all 4 summary cards). |
| C10 (`/interviewer/interviews`, `/interviewer/interviews/:id`) | **PASS** — Pre-confirmation: `/interviewer/interviews` showed `0` counts with clear informative message; `/interviewer/interviews/A01` showed clear `404` notice. Post-confirmation: `int-content` saw only `A01` (no `A02`, no Executive internal note `CONFIDENTIAL_EXEC_NOTE_XYZ`), received `403 FORBIDDEN` on `/interviewer/interviews/A02`, returned cleanly via `Back`, reloaded `/interviewer/interviews/A01` on direct URL, downloaded `demo-cv.pdf` via `GET /api/applications/A01/cv` (`blob`), validated empty `score`/`feedback` (`aria-invalid` + `aria-describedby`), received `409 INTERVIEW_NOT_FINISHED` before interview end while retaining inputs, then submitted `POST /api/interviews/A01/assessment` (`201 Created`) after advancing to `PostInterview` and transitioned in place to read-only recorded assessment without `window.location.reload()`. Switching to `int-comms` showed only `A02` and returned `403` on `/interviewer/interviews/A01`. Verified `slow`, `error` + `Retry`, and `empty` modes. |
| Wrong-role guards | **PASS** — `Interviewer` opening `/executive/schedule` rendered `"Không có quyền truy cập"`. |
| Mock request log | **PASS** — Recorded `46` requests across the full normal walkthrough in [trong-verification-summary.json](trong-verification-summary.json) with zero per-keystroke request spam and zero duplicate fetch loops. |
| Responsive & semantic (`360px`, `768px`, `1280px`) | **PASS** — `document.documentElement.scrollWidth > document.documentElement.clientWidth` returned `false` (`360/360`, `753/753`, `1265/1265`) on all 4 routes; overflowing elements outside `.schedule-page__table-wrapper` returned `[]`; `1` `<h1>` per screen, no skipped heading levels, 4 landmarks (`header`, `nav`, `main`, `footer`), `0` unlabeled controls, all standalone `<button>` and `<a href>` heights `>= 44px`, body font size `16px`. |
| Live W3C Nu HTML Checker & AX tree | **PASS** — `0` errors and `0` warnings on rendered HTML for `/executive/interview-setup`, `/executive/schedule`, `/interviewer/interviews`, and `/interviewer/interviews/A01`. Chrome DevTools Accessibility tree confirmed `banner`, `navigation`, `main`, `contentinfo`, `heading`, `form`, `combobox`, `textbox`, `checkbox`, `table`, and `DescriptionList` roles. |

## Captured Screenshots (`screenshots/pa3/trong/`, `deviceScaleFactor: 1`)
- C4: `c4-interview-setup-360.png`, `c4-interview-setup-768.png`, `c4-interview-setup-1280.png`
- C8–C9: `c8-c9-schedule-360.png`, `c8-c9-schedule-768.png`, `c8-c9-schedule-1280.png`
- C10 list: `c10-interviews-360.png`, `c10-interviews-768.png`, `c10-interviews-1280.png`
- C10 detail: `c10-interview-detail-360.png`, `c10-interview-detail-768.png`, `c10-interview-detail-1280.png`

Machine-readable metrics, AX tree roles, and mock request logs: [trong-verification-summary.json](trong-verification-summary.json).
