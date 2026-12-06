# ClubFlow PA#3 frontend handoff

## Team

| Member            | Student ID | Ownership                                             |
| ----------------- | ---------- | ----------------------------------------------------- |
| Lê Đức Phúc       | 24127107   | C1–C3, routing, auth, API client and mock server core |
| Hoàng Quang Trung | 24127576   | C5–C7, C11 and the original contract checker          |
| Nguyễn Hải Trọng  | 24127311   | C4, C8–C10 and release packaging                      |

## How to run

Use Node.js 20.19+ in the 20.x series, or Node.js 22.12 or newer for the React client. In the first PowerShell terminal at the repository root, start the mock with:

```powershell
$env:MOCK_MODE = "normal"
$env:MOCK_SCENARIO = "seeded"
$env:PORT = "3001"
node mock/server.mjs
```

Use `seeded` for direct links to A01 and A02 and for the course checker. Use `first-run` for the walkthrough below. Set it before starting the process. A restart resets the mock data. In Command Prompt, set the same variables with `set "MOCK_SCENARIO=first-run"` or `set "MOCK_SCENARIO=seeded"`, `set "MOCK_MODE=normal"` and `set "PORT=3001"`.

Keep the mock running. From the repository root in a second Windows terminal, install dependencies and start Vite:

```powershell
npm.cmd --prefix client ci
npm.cmd --prefix client run dev
```

Open the Local URL printed by Vite. To test the build, run `npm.cmd --prefix client run build` and `npm.cmd --prefix client run preview`, then open the preview URL. Both servers forward `/api` to port 3001. Run the client tests with `npm.cmd --prefix client test`. See [Mock setup and modes](mock/README.md) for the other response modes.

## Demo accounts

These credentials are fictional and only for the local mock.

| Name in examples | Role        | E-mail                           | Password      |
| ---------------- | ----------- | -------------------------------- | ------------- |
| exec             | Executive   | executive@example.test           | wad-hcmus2026 |
| studentA         | Applicant   | student-a@example.test           | wad-hcmus2026 |
| int-content      | Interviewer | interviewer-content@example.test | wad-hcmus2026 |
| int-comms        | Interviewer | interviewer-comms@example.test   | wad-hcmus2026 |

## Routes

C1–C11 are registered. The parameterized URLs below use IDs from the default seed. HTTP paths are relative to `/api`.

| Client URL                    | Role        | Steps | API and prerequisites                                                                                                                                                                                                                                     |
| ----------------------------- | ----------- | ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                           | Public      | C1    | `GET /campaign/public`. Shows an empty state before publication.                                                                                                                                                                                          |
| `/campaign`                   | Public      | C1    | `GET /campaign/public`. Shows an empty state before publication.                                                                                                                                                                                          |
| `/login`                      | Public      | C2    | `POST /auth/login`, `GET /auth/me`. Keep the requested internal return path.                                                                                                                                                                              |
| `/executive`                  | Executive   | C2    | `GET /auth/me` restores a session.                                                                                                                                                                                                                        |
| `/applicant`                  | Applicant   | C2    | `GET /auth/me` restores a session. `GET /campaign/public` supplies the position links.                                                                                                                                                                    |
| `/interviewer`                | Interviewer | C2    | `GET /auth/me` restores a session.                                                                                                                                                                                                                        |
| `/executive/campaign`         | Executive   | C3    | `GET /campaign`, `PUT /campaign/draft`, `POST /campaign/publish`, `POST /demo/advance`. The saved-draft preview opens within this route.                                                                                                                  |
| `/executive/interview-setup`  | Executive   | C4    | Registered and linked from `/executive` and `/executive/campaign`. `GET /interview-setup`, `PUT /interview-setup`, `GET /campaign` (for published positions and lock state).                                                                              |
| `/positions/content/apply`    | Applicant   | C5    | `GET /campaign/public`, `GET /application-options`, `GET /applications/mine`, `POST /applications`. Student A can open the existing Content application.                                                                                                  |
| `/positions/events/apply`     | Applicant   | C5    | `GET /campaign/public`, `GET /application-options`, `GET /applications/mine`, `POST /applications`. The seeded Events position is open for a new application by `studentA`.                                                                               |
| `/applications`               | Applicant   | C6    | `GET /applications/mine`. A01 and A02 are seeded for Student A.                                                                                                                                                                                           |
| `/applications/A01`           | Applicant   | C6    | `GET /applications/A01`, `GET /applications/A01/cv`. Sign in as Student A.                                                                                                                                                                                |
| `/executive/applications`     | Executive   | C7    | `GET /screening`, `GET /schedule`, `GET /screening/export`.                                                                                                                                                                                               |
| `/executive/applications/A01` | Executive   | C7    | List endpoints plus `GET /applications/A01`, `GET /applications/A01/cv` and `PATCH /screening/A01`.                                                                                                                                                       |
| `/executive/schedule`         | Executive   | C8–C9 | Registered and linked from `/executive` and `/executive/applications`. `GET /schedule`, `POST /schedule/generate`, `PUT /schedule/assignments/:id`, `POST /schedule/save`, `GET /schedule/export`, `POST /schedule/confirm`. Generate after shortlisting. |
| `/interviewer/interviews`     | Interviewer | C10   | `GET /interviews/mine`. Shows an empty state before confirmation.                                                                                                                                                                                         |
| `/interviewer/interviews/A01` | Interviewer | C10   | `GET /interviews/A01`, `GET /applications/A01/cv`, `POST /interviews/A01/assessment`. Assign A01 to `int-content` and confirm first. Before confirmation it displays a not-available message. Submit after the interview ends.                            |
| `/executive/results`          | Executive   | C11   | Registered and linked from `/executive`. `GET /results`, `PUT /results/:id`, `POST /applications/:id/result/publish`. Recording and publication require a shortlisted application, its confirmed interview, and a submitted assessment.                   |
| `/notifications`              | Applicant   | C11   | Registered and linked from `/applicant`. `GET /notifications`. Each published result links to that application's C6 detail.                                                                                                                               |
| `/not-found`                  | Any         | C2    | No page-specific API request. This unmatched URL shows the not-found page.                                                                                                                                                                                |

Feature modules export an array of `{ path, Component, roles }` for registration in `client/src/app/routes.jsx`. Omit `roles` for public routes. Use the exact role names from the API for protected routes. Supply `homeLabel` on a feature's entry route to add it to the eligible role home. If the route pattern has a parameter, use `homePath` for its concrete landing URL. The C5 route replaces the protected C1 handoff. The C3 editor links to registered Interview Setup and Application Review entries that declare `homeLabel`.

Read auth through `useAuth()`. The context exposes `user`, `token`, `status`, `error`, `login`, `logout` and `retry`. The shared `request(path, { method, body, signal, responseType })` accepts a relative `/api/...` path and sends the current Bearer token. JSON is the default response type. Use `blob` for PDF and `text` for CSV. Errors expose `status`, `code`, `message`, `fields` and extra contract details such as `applicationIds`.

## Product owner decisions

The local mock clock, fixture accounts and first-run startup are implementation decisions. See [Foundation design](docs/superpowers/specs/2026-11-26-pa3-gates-design.md). No separate product-owner post is cited for these decisions.

## First-run walkthrough

Start one mock with `MOCK_SCENARIO=first-run` and `MOCK_MODE=normal`, then leave it running through C11. Use separate browser profiles or sign out before switching accounts. Start the checker separately with a fresh `seeded` mock.

1. **C1–C3.** Open `/campaign` and confirm the public page has no campaign. Sign in as `exec`. Create a campaign with positions named `Content` and `Communications`. Set the dates to October 15–30, 2026. Save the draft, preview it and publish it. Reload the public page to see the campaign.
2. **C4.** Open **Thiết lập phỏng vấn**. Assign Content to `int-content` and Communications to `int-comms`. Give both the morning availability window, select rooms R201 and R202, and save November 5, 2026, 09:00–11:00 in 20-minute slots.
3. **C5–C6.** As a signed-out visitor, click **Ứng tuyển** on Content and sign in as `studentA`. Submit the fictional PDF from `mock/data/demo-cv.pdf` with morning availability. Apply to Communications with the same account. The two submissions create A01 and A02. Check both in **Hồ sơ của tôi**.
4. **C7–C9.** As `exec`, shortlist both applications in **Duyệt hồ sơ ứng tuyển** and open the scheduling page. In the editor, advance the demo clock past the application deadline. Generate and save the schedule. For the applicant conflict demo, assign A02 the same start time as A01 in R202 while A01 is in R201, then attempt confirmation. Restore a valid distinct slot, save again and confirm. The schedule and interview setup become read-only.
5. **C10.** The Interviewers see only their own assignments and CVs. As `exec`, advance the demo clock past the interview date from the campaign editor. Sign in as each Interviewer and submit an assessment for the assigned application.
6. **C11.** As `exec`, save and publish the outcome separately for each application in **Kết quả tuyển dụng**. As `studentA`, open **Thông báo kết quả** and follow the links to the two application records.

## Verification

- **Phúc:** [C1](checks/pa3/phuc/c1-campaign.md), [C2](checks/pa3/phuc/c2-auth.md), [C3](checks/pa3/phuc/c3-campaign.md), [full C1–C11 walkthrough](checks/pa3/phuc/final-validation.md), [first-run browser evidence](checks/pa3/phuc/final-first-run.json), and [default-seed course checker output](checks/pa3/phuc/final-contract-normal.json).
- **Trọng:** [C4 and C8–C10 self-checks](checks/pa3/trong/c4-c8-c9-c10-checks.md) and [Phúc's peer review of Trọng's C4 and C8–C10](checks/pa3/phuc/final-review.md), including confirmation locks and interview and CV permissions.
- **Trung:** [Trọng's peer review of C5–C7 and C11](checks/pa3/trong/review-trung-c5-c6-c7-c11.md) and [Lead's integrated Chromium walkthrough entry](AI-LOG.md#november-28-2026--leads-integrated-chromium-walkthrough-a3f439f).

## Libraries

Node.js built-ins cover HTTP, filesystem loading and test execution without mock installation. The client uses React for rendering and shared context, React Router for browser routes, Vite for development and build, and plain CSS for styling.

## Not done

None — all C1–C11 steps, final team release approval, and submission packaging are complete. The submission ZIP was extracted and its bundled build opened all 20 documented URLs at 360, 768 and 1280 px in headless Chromium, with no page-level horizontal overflow. Each C7 Retry button recovered the three failed reads without a reload. See the [PA#3 verification summary](checks/pa3/README.md) for the scope of the smoke test (the PA#3 self-assessment report is preserved in Git at `6c27314:SELF_ASSESSMENT_REPORT.md`).
