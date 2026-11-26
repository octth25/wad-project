# ClubFlow PA#3 frontend handoff

## Team

| Member | Student ID | Ownership |
|---|---|---|
| Lê Đức Phúc | 24127107 | C1–C3, routing, auth, API client and mock server core |
| Hoàng Quang Trung | 24127576 | C5–C7, C11 and the original contract checker |
| Nguyễn Hải Trọng | 24127311 | C4, C8–C10 and release packaging |

## How to run

Run `node mock/server.mjs` at the repository root using Node.js 18 or newer. The mock defaults to port 3001 and mode `normal`. Restart the process to reset the seed. See [Mock setup and modes](mock/README.md) for environment variables and verification.

For the client, use Node.js 20.19+ or 22.12+ as required by Vite. Run `npm --prefix client ci`, then `npm --prefix client run dev`. Build with `npm --prefix client run build` and preview with `npm --prefix client run preview`. Leave the mock running in a second terminal. Both Vite servers forward `/api` to port 3001. Run the foundation tests with `npm --prefix client test`.

## Demo accounts

These credentials are fictional and only for the local mock.

| Name in examples | Role | E-mail | Password |
|---|---|---|---|
| exec | Executive | executive@example.test | Exec-demo-2026 |
| studentA | Applicant | student-a@example.test | Applicant-demo-2026 |
| int-content | Interviewer | interviewer-content@example.test | Content-demo-2026 |
| int-comms | Interviewer | interviewer-comms@example.test | Comms-demo-2026 |

## Routes

The foundation registers `/` as a landing page, `/login` as the sign-in page, and the three role home paths below. The feature routes in this table describe the PA#3 flow as each owner adds their screens. HTTP paths are relative to `/api`.

| Client route | Role | Steps | API and prerequisites |
|---|---|---|---|
| `/`, `/campaign` | Public | C1 | `GET /campaign/public`. Campaign must be published. |
| `/login` | Public | C2 | `POST /auth/login`, `GET /auth/me`. Keep the requested internal return path. |
| `/executive` | Executive | C2 | `GET /auth/me` restores a session. |
| `/applicant` | Applicant | C2 | `GET /auth/me` restores a session. |
| `/interviewer` | Interviewer | C2 | `GET /auth/me` restores a session. |
| `/executive/campaign` | Executive | C3 | `GET /campaign`, `PUT /campaign/draft`, `POST /campaign/publish`, `POST /demo/advance`. Preview uses the saved draft. |
| `/executive/interview-setup` | Executive | C4 | `GET` and `PUT /interview-setup`. |
| `/positions/:positionId/apply` | Applicant | C5 | `GET /campaign/public`, `GET /application-options`, `POST /applications`. Requires an open campaign for a new application. |
| `/applications`, `/applications/:id` | Applicant | C6 | `GET /applications/mine`, `GET /applications/:id`, `GET /applications/:id/cv`. A01 and A02 are seeded for Student A. |
| `/executive/applications`, `/executive/applications/:id` | Executive | C7 | `GET /screening`, `GET /screening/export`, `GET /applications/:id`, `GET /applications/:id/cv`, `PATCH /screening/:id`. |
| `/executive/schedule` | Executive | C8–C9 | `GET /schedule`, `POST /schedule/generate`, `PUT /schedule/assignments/:id`, `POST /schedule/save`, `GET /schedule/export`, `POST /schedule/confirm`. Generate after shortlisting. |
| `/interviewer/interviews`, `/interviewer/interviews/:id` | Interviewer | C10 | `GET /interviews/mine`, `GET /interviews/:id`, `GET /applications/:id/cv`, `POST /interviews/:id/assessment`. Confirm first and reach interview end before submitting. |
| `/executive/results` | Executive | C11 | Registered and linked from `/executive`. `GET /results`, `PUT /results/:id`, `POST /applications/:id/result/publish`. Recording and publication require a shortlisted application, its confirmed interview, and a submitted assessment. |
| `/notifications` | Applicant | C11 | Registered and linked from `/applicant`. `GET /notifications`. Each published result links to that application's C6 detail. |
| Unmatched paths | Any | C2 | Render a not-found page. |

Feature modules export an array of `{ path, Component, roles }` for registration in `client/src/app/routes.jsx`. Omit `roles` for public routes. Use the exact role names from the API for protected routes.

Read auth through `useAuth()`. The context exposes `user`, `token`, `status`, `error`, `login`, `logout` and `retry`. The shared `request(path, { method, body, signal, responseType })` accepts a relative `/api/...` path and sends the current Bearer token. JSON is the default response type. Use `blob` for PDF and `text` for CSV. Errors expose `status`, `code`, `message` and `fields`.

## Product owner decisions

The local mock clock and fixture accounts are implementation decisions. See [Foundation design](docs/superpowers/specs/2026-11-26-pa3-gates-design.md). No separate product-owner post is cited for these decisions.

## Libraries

Node.js built-ins cover HTTP, filesystem loading and test execution without mock installation. The client uses React for rendering and shared context, React Router for browser routes, Vite for development and build, and plain CSS for styling.

## Not done

The foundation includes sign-in, role homes, route guards and the shared layout. The C11 Executive results and Applicant notifications screens are registered. Campaign browsing and editing, remaining feature screens and their navigation links, and full-flow verification remain pending. Team cross-review remains pending.
