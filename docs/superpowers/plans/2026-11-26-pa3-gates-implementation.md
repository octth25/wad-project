# PA#3 gates implementation plan

**Goal** Establish the shared decisions, contract and mock for the C1–C11 flow.

**Architecture** Keep the PA#2 prototype in the repository root. Define the PA#3 HTTP boundary first, then implement a standalone server with resource-owned handlers.

**Tech stack** Node.js 18+ built-ins, JSON seed, Markdown HTTP contracts. React, Vite, BrowserRouter and plain CSS apply to the next client milestone.

**Design** [PA#3 foundation design](../specs/2026-11-26-pa3-gates-design.md)

## Work sequence

1. Record G0 in the design, `AGENTS.md`, `brief.md` and `FRONTEND.md`. Check that the mock clock can span application submission, schedule confirmation and assessment with the same IDs.
2. Write and commit `docs/api/README.md` and ordered resource contracts with runnable examples. Review endpoint, role, field and error consistency. Preserve draft/published and public/private distinctions. Record missing team sign-off separately.
3. Before mock code, write the HTTP verification that replays all contract examples on a fresh process and tests phase, ownership and mode semantics. Observe the initial failure with no server.
4. Add `mock/data/`, shared HTTP utilities, auth, and domain route modules. Run all examples and runtime checks, store evidence, and commit separately from the contract.
5. Record the original checker run when the file from the course materials is available. Keep client network consumers for the following milestone.

## Acceptance checks

Exercise duplicate and distinct position applications, invalid form values, two applications by one person overlapping, adjacent slots, every confirmation guard, assignment-only CV and assessment access, persistence across simulated date advances, and visibility before and after results publication. Verify restart-safe local tokens, recursive empty responses, artificial latency, and the sign-in exception in error mode.
