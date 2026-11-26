# ClubFlow PA#3 frontend handoff

## Team

| Member | Student ID | Ownership |
|---|---|---|
| Lê Đức Phúc | 24127107 | C1–C3, routing, auth, API client and mock server core |
| Hoàng Quang Trung | 24127576 | C5–C7, C11 and the original contract checker |
| Nguyễn Hải Trọng | 24127311 | C4, C8–C10 and release packaging |

## How to run

Run `node mock/server.mjs` at the repository root using Node.js 18 or newer. The mock defaults to port 3001 and mode `normal`. Restart the process to reset the seed. See [Mock setup and modes](mock/README.md) for environment variables and verification.

After the client milestone is implemented, run `npm --prefix client ci`, then `npm --prefix client run dev`. Build with `npm --prefix client run build` and preview with `npm --prefix client run preview`. Leave the mock running in a second terminal. The development and preview servers must proxy `/api` to port 3001.

## Demo accounts

These credentials are fictional and only for the local mock.

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| exec | Executive | executive@example.test | Exec-demo-2026 |
| studentA | Applicant | student-a@example.test | Applicant-demo-2026 |
| int-content | Interviewer | interviewer-content@example.test | Content-demo-2026 |
| int-comms | Interviewer | interviewer-comms@example.test | Comms-demo-2026 |

## Routes

These are the PA#3 route decisions for the upcoming client. HTTP paths in the table are relative to `/api`.

| Client route | Role | Steps | API and prerequisites |
|---|---|---|---|
| `/`, `/campaign` | Public | C1 | `GET /campaign/public`. Campaign must be published. |
| `/login` | Public | C2 | `POST /auth/login`, `GET /auth/me`. Keep the requested internal return path. |
| `/executive` | Executive | C2 | `GET /auth/me`, links to Executive steps. |
| `/executive/campaign` | Executive | C3 | `GET /campaign`, `PUT /campaign/draft`, `POST /campaign/publish`, `POST /demo/advance`. Preview uses the saved draft. |
| `/executive/interview-setup` | Executive | C4 | `GET` and `PUT /interview-setup`. |
| `/positions/:positionId/apply` | Applicant | C5 | `GET /campaign/public`, `GET /application-options`, `POST /applications`. Requires an open campaign for a new application. |
| `/applications`, `/applications/:id` | Applicant | C6 | `GET /applications/mine`, `GET /applications/:id`, `GET /applications/:id/cv`. A01 and A02 are seeded for Student A. |
| `/executive/applications`, `/executive/applications/:id` | Executive | C7 | `GET /screening`, `GET /screening/export`, `GET /applications/:id`, `GET /applications/:id/cv`, `PATCH /screening/:id`. |
| `/executive/schedule` | Executive | C8–C9 | `GET /schedule`, `POST /schedule/generate`, `PUT /schedule/assignments/:id`, `POST /schedule/save`, `GET /schedule/export`, `POST /schedule/confirm`. Generate after shortlisting. |
| `/interviewer/interviews`, `/interviewer/interviews/:id` | Interviewer | C10 | `GET /interviews/mine`, `GET /interviews/:id`, `GET /applications/:id/cv`, `POST /interviews/:id/assessment`. Confirm first and reach interview end before submitting. |
| `/executive/results` | Executive | C11 | `GET /results`, `PUT /results/:id`, `POST /results/publish`. Requires completed interview assessments for results being published. |
| `/notifications` | Applicant | C11 | `GET /notifications`. Published results also appear in C6. |
| Unmatched paths | Any | C2 | Render a not-found page. |

## Product owner decisions

The local mock clock and fixture accounts are implementation decisions. See [Foundation design](docs/superpowers/specs/2026-11-26-pa3-gates-design.md). No separate product-owner post is cited for these decisions.

## Libraries

Node.js built-ins cover HTTP, filesystem loading and test execution without mock installation. The future client uses React for rendering and shared context, React Router for browser routes, Vite for development and build, and plain CSS for styling.

## Not done

The client and its Chromium, responsive, accessibility and rendered HTML checks follow the gates. Team cross-review and the lecturer's original checker require the team's actual review and source files.
