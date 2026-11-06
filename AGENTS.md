# ClubFlow — instructions for coding agents

## Product source and PA#2 deliverable

Use `docs/ClubFlow-final-project-brief.pdf` as the product specification and follow the latest PA#2 assignment instructions supplied by the team. The assignment lets the team choose the design, layout, content, and colours. The reference screens are inspiration, not a screenshot to copy. React is allowed. For a React submission, include the built `apps/web/dist/` output and a root `PROTOTYPE.md` that names the exact path/URL of each of the three screens and explains how to serve the build locally. The grader runs with JavaScript enabled.

Implement the complete Executive prototype flow in this order:

1. Create Recruitment Campaign.
2. Application Review.
3. Interview Scheduling.

The first screen prepares, previews, saves, and publishes a campaign. The second reviews submitted applications individually and can shortlist or reject each one. The third schedules only shortlisted applications, allows draft adjustments, identifies conflicts and unassigned reasons, and confirms only a valid schedule. Keep screens connected and use the same campaign and dates throughout. Screen transitions do not invent applicants or automatically shortlist applications.

The broader product serves one club and one active campaign at a time with pre-created Executive, Applicant, and Interviewer accounts. Visitors can browse public campaigns; Applicants must sign in to apply and can only see their own data. Interviewers can only see assigned interviews and CVs and can assess their assigned candidates. Executive-only screening notes must never be exposed to Applicants or Interviewers. Departments are organizational units, not access roles.

## PA#2 correctness requirements

- Fix every issue listed in the brief's “Fix these” section. Use coherent dates across all screens; give Application Review the correct title; keep list and application details readable at narrow widths; make schedule counts agree with actual rows; show only real conflicts involving overlapping interviews; use different people for applicants and interviewers; remove university verification claims; remove the specified template footer text.
- A shortlisted application passed CV screening; that status does not mean accepted or scheduled. A student's applications to different positions have independent decisions.
- Applications are unique by campaign + applicant + position. Accept PDF CVs up to 5 MB and motivation statements up to 300 words. Explain validation errors and preserve valid form input.
- Only shortlisted applications enter scheduling. Use one interview date and a common duration of 15, 20, or 30 minutes. Assign an interviewer qualified for the position, a mutually available time, and a room. Each room hosts at most one interview at a time. Check applicant, interviewer, and room overlaps within the campaign. Keep unscheduled applications Unassigned with a reason; never reject them automatically.
- Block schedule confirmation until applications are closed, all applications are reviewed, all shortlisted applications have valid assignments, and no conflicts remain. Confirmation makes the campaign configuration, applications, and schedule read-only. Confirmation is not publication of final recruitment results.
- After interviews, assigned Interviewers submit one assessment per completed interview. The Executive records Pass/Fail per position; applicants can see their own final result and in-app notification.
- Use sample applicants and interviewers with distinct identities. Include realistic long Vietnamese names or position labels and check text wrapping at 360px.

## Scope limits

Do not add multiple clubs or simultaneous active campaigns, self-service account creation or recovery, university account verification or SSO, dynamic room creation or university room booking, schedules outside the campaign, large-scale schedule optimization, AI screening, advanced analytics, audit trails, customizable application forms, chat, payments, a mobile app, or post-recruitment member/event/task management unless the product owners explicitly change scope. Do not describe students or credentials as verified. If a product-owner answer changes scope, cite the repository source for that decision.

## Design, accessibility, and implementation

- `apps/web` is React + TypeScript + Vite. Choose a coherent visual system and responsive layout for the product; do not copy a reference screenshot mechanically.
- Make all three screens usable at phone, tablet, and desktop widths. Keep review list and details readable together or in a clear responsive stack. Avoid page-level horizontal overflow.
- Use semantic landmarks and heading order, visible labels for form controls, useful image alt text, keyboard-accessible controls, clear focus states, and sufficient text contrast. Buttons and links should have comfortable touch targets.
- Do not use dead `href="#"` links or pretend controls. Each control shown as interactive must perform its stated action. Use real route/path links that work when a screen URL is opened directly from the local static server.
- Do not include “Verified”, “Verified Student”, “100% verified”, or “Verified Attachments”. Do not include “© 2025 ClubFlow”, “Privacy Policy”, “Terms of Service”, or “Support Center”.
- `apps/api` is Express + TypeScript; Prisma schema is at `apps/api/prisma/schema.prisma`. Validate inputs and enforce role/ownership rules on the server. Never trust client-supplied role, ownership, statuses, schedule state, or file metadata.
- Use environment variables for configuration. Never commit secrets, `.env`, uploaded CVs, or local database files. Store uploaded CVs outside the public web root.
- For PA#2, the React prototype can use clearly identified sample data and local state; viewing and grading the built prototype must not require a running API or database. Do not present mock behavior as production authentication, CV storage, or scheduling.

## Development commands

Use the existing checkout under `/workspace`; each cloud task already runs in an isolated environment. Do not create a Git worktree unless explicitly requested. From `/workspace/wad-project`:

```sh
npm ci
npm run dev --workspace @clubflow/web -- --host 0.0.0.0
npm run build --workspace @clubflow/web
```

Vite serves the frontend at port 5173. Build output goes to `apps/web/dist/`. The API workspace is optional for PA#2; database commands are not needed to build or review the static prototype. For later full-stack work, inspect `apps/api/.env.example` first, preserve any existing `.env`, generate Prisma, and diagnose the previously observed SQLite migration error before claiming the database is ready.

## Prototype hand-in and review

For React submissions, create/update root `PROTOTYPE.md` with the exact local-server URL/path of each screen, the build and serve commands, sample-data behavior, implemented interactions, and known limitations. Build before hand-in and include `apps/web/dist/` in the submitted files even if Git ignores generated output. Verify the actual built files work when served locally and each documented screen opens directly. Do not claim checks that were not run.

Before finishing a product change, inspect `git status` and preserve unrelated user work. Do not overwrite existing user files or secrets. Add meaningful checks for implemented domain rules and access boundaries; distinguish prototype checks from backend/database checks.
