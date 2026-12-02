# Peer review of Trọng's C4 and C8–C10

Reviewed on November 28, 2026, against `pa3` commit `4644c36`. The review used the same Chrome session and mock for the [integrated walkthrough](final-validation.md).

## Review cases

| Focus | Observed evidence |
|---|---|
| Confirmation blockers | The server refused confirmation with 409 while applications were open, when A02 was pending, when A01/A02 overlapped, and when A02 had no assignment. The UI showed the pending application returned by the server. |
| Locks after confirmation | After confirmation the UI disabled the scheduler's edit, generate, save and confirm actions. Reopening C4 showed read-only configuration. C3 campaign edits and C7 screening were also read-only. Representative direct mutations of C3, C4, C7 and C8–C9 returned `409 SCHEDULE_LOCKED`. |
| Schedule and CV visibility | Before confirmation, the Interviewer had no assigned interviews and the CV request returned 403. After confirmation, `int-content` saw A01 only and `int-comms` saw A02 only. The foreign interview detail and CV were denied, while the assigned PDF returned bytes beginning with `%PDF-`. The API and rendered detail omitted the Executive note. |
| Assessment timing and ownership | An early submission returned `409 INTERVIEW_NOT_FINISHED` and kept the feedback. Both Interviewers submitted their own assessments after the mock clock advanced. A duplicate submission returned `409 ASSESSMENT_EXISTS`. Wrong-role navigation to the Executive schedule was denied. |
| Responsive layout | C4, confirmed C8–C9, and C10 list and detail passed at 360, 768 and 1280 px. The 12 checks recorded no page overflow, unlabeled controls, extra H1s or standalone tap targets under 44 px. |

No release-blocking issue was reproduced in these review cases. This review did not rerun Nu validation, the Accessibility tree or the ZIP extraction check. See the [owner's C4/C8–C10 evidence](../trong/c4-c8-c9-c10-checks.md) for the earlier Nu and accessibility results.
