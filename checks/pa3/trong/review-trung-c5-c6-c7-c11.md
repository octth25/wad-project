# Peer Review: Trung's PA#3 Features (C5/C6, C7, C11)

- **Reviewer:** Nguyễn Hải Trọng (`24127311`)
- **Author under review:** Hoàng Quang Trung (`24127576`)
- **Date:** November 28, 2026
- **Scope:** Read-only code inspection and live headless Chromium verification of C5/C6 (Applicant Flow), C7 (Executive Screening + C7 → C8 handoff), and C11 (Final Results & Notifications + C10 → C11 handoff).
- **Environment:** Node.js `v24.21.0`, Vite `7.3.8`, `mock/server.mjs`, headless Chrome (`deviceScaleFactor: 1`), and live W3C Nu HTML Checker (`https://validator.w3.org/nu/?out=json`).

## Files Inspected
- **Contracts:** `docs/api/04-applications.md`, `docs/api/05-screening.md`, `docs/api/08-results.md`
- **C5/C6 (Applicant):** `client/src/api/applications.js`, `client/src/features/applicant/ApplyPage.jsx`, `ApplicationsPages.jsx`, `applicationForm.js`, `useApplicantData.js`, `routes.jsx`, `applicant.css`
- **C7 (Screening):** `client/src/api/screening.js`, `client/src/features/review/ReviewPage.jsx`, `ReviewList.jsx`, `ReviewDetail.jsx`, `ReviewDownload.jsx`, `useReviewRequest.js`, `review.css`
- **C11 (Results & Notifications):** `client/src/api/results.js`, `client/src/features/results/ResultsPages.jsx`, `resultDecision.js`, `routes.jsx`, `results.css`
- **Route Wiring:** `client/src/app/routes.jsx`

## Verification Commands & Results
| Command / Check | Observed Result |
|---|---|
| `git diff -- docs/api mock` | **PASS** — Empty output (`0` edits to contract or mock). |
| `npm --prefix client test` | **PASS** — `23/23` unit tests passed (`0` failures), including Trung's `applicant.test.js`, `screening.test.js`, and `results.test.js`. |
| `npm --prefix client run build` | **PASS** — `vite v7.3.8` transformed `92` modules and built `client/dist/` cleanly (`index-nNsrhCVP.css` `22.79 kB`, `index-Dufs_Wt5.js` `345.11 kB`). |
| Live W3C Nu HTML Checker (`validator.w3.org/nu`) | **PASS** — `0` errors and `0` warnings on rendered HTML across all 6 tested screens (`c5-apply`, `c6-list`, `c6-detail`, `c7-review-drawer`, `c11-results`, `c11-notifications`). |
| Responsive & semantic (`360px`, `768px`, `1280px`) | **PASS** — Zero horizontal page overflow (`scrollWidth <= clientWidth`), single `<h1>`, `0` unlabeled controls, and `0` tap targets under `44px` across all tested screens. |

## Feature & Cross-Feature Handoff Findings

### 1. C5/C6 — Applicant Application & Tracking (`PASS`)
- **Contract & Validation:** `applicationForm.js` enforces all documented limits (`student.name` 1–120, `student.studentId` 1–30, `student.email` matching signed-in account, `motivation` 1–300 words, `>= 1` availability window, PDF extension/magic header `%PDF-`/trailer `%%EOF`/5 MiB limit/canonical base64). Field errors bind via `aria-invalid` and `aria-describedby`.
- **Duplicate & Independent Submissions:** Opening `/positions/content/apply` as `studentA` detected existing `A01` and opened `/applications/A01` with `"Đang hiển thị hồ sơ bạn đã nộp."`. Uploading `mock/data/demo-cv.pdf` on `/positions/events/apply` created `A03` independently without altering `A01` or `A02`.
- **Tracking, CV Download & Mock Modes:** `/applications` listed `A01`, `A02`, and `A03` independently; `/applications/A03` downloaded `demo-cv.pdf` via `GET /api/applications/A03/cv` (`blob`). Error mode + `Retry` recovered `/applications` without page reload.

### 2. C7 — Executive Screening & C7 → C8 Handoff (`PASS`)
- **List, Controls & Drawer:** Verified search, status filter, sort, URL-synced pagination (`Trang 1 / 3` → `Trang 2 / 3`), CSV export (`clubflow-screening.csv`), and simultaneous readability of the list and open detail drawer (`A01`) at `360px`, `768px`, and `1280px`.
- **Independent Decisions & Notes:** Saving internal note `"TRUNG_PEER_REVIEW_SECRET_NOTE"` and shortlisting `A01` updated only `A01`; `A02` (`Shortlisted`) and `A03` (`Rejected`) updated independently.
- **C7 → C8 Handoff:** With `createReviewRoutes({ scheduleAvailable: true })` in `client/src/app/routes.jsx`, shortlisting `A01` immediately enabled `<Link to="/executive/schedule">Chuyển sang lập lịch phỏng vấn</Link>`, which navigated cleanly via React Router into C8 with shortlisted applications appearing in the draft schedule.
- **Post-C9 Read-Only Lock:** After confirming the schedule in C9, opening `/executive/applications/A01` displayed `"Lịch phỏng vấn đã xác nhận. Hồ sơ chỉ có thể xem."`, set `#review-note` to `readOnly`, and disabled decision buttons (`Rejected` disabled). Empty mode displayed `0 hồ sơ phù hợp`.

### 3. C11 — Final Results, Notifications & C10 → C11 Handoff (`PASS`)
- **Contract Alignment:** Uses `GET /api/results`, `PUT /api/results/:id` with documented `Pass` / `Fail` decisions (`docs/api/08-results.md`), `POST /api/applications/:id/result/publish`, and `GET /api/notifications`. CV-rejected `A03` is properly excluded from `/executive/results`.
- **C10 → C11 Integration:** Before C10 assessments, both `A01` and `A02` showed `"Đang chờ đánh giá phỏng vấn."` with disabled decision/publish controls. After `int-content` submitted a C10 assessment (`score: 5`, `"Strong C10 peer-review feedback."`) for `A01` only, `/executive/results` displayed `Điểm 5 / 5` and the exact feedback on `A01` with editable controls while keeping unassessed `A02` disabled.
- **Per-Application Publication & Privacy:** Recording `Pass` (`Trúng tuyển`) and publishing `A01` via `POST /api/applications/A01/result/publish` published only `A01`, leaving `A02` unaffected. As `studentA`, `/notifications` displayed exactly one notification for `A01` linking to `/applications/A01`, `/applications/A01` showed `Trúng tuyển`, `A02` and `A03` showed no final result, and `"TRUNG_PEER_REVIEW_SECRET_NOTE"` never leaked to Applicant views. Empty mode rendered `"Bạn chưa có thông báo kết quả."`.

## Defects & Non-Blocking Suggestions
- **Blocking defects:** None (`0` blocking issues found).
- **Non-blocking UX polish suggestions for Trung:**
  1. `client/src/features/review/ReviewPage.jsx` (line 13): Wrap the enabled `<Link className="button" to="/executive/schedule">` inside `<div className="review-handoff">` (matching the disabled branch) so the C7 → C8 handoff button keeps consistent `margin-block-end: var(--space-4)` spacing above the lock banner / filter form.
  2. `client/src/features/review/review.css` (line 42) and `client/src/features/results/results.css` (line 27): Consider increasing right padding on `<select>` elements (e.g., `padding-inline-end: var(--space-6)`) so longer Vietnamese option labels (`"Không qua vòng sàng lọc"`, `"Không trúng tuyển"`) have extra clearance from the native dropdown arrow on narrow screens.

## Verdict
**APPROVED** — Trung's C5/C6, C7, and C11 implementations align cleanly with the API contracts, pass all unit/build/W3C Nu/responsive checks, and integrate smoothly across both the **C7 → C8** and **C10 → C11** handoffs.
