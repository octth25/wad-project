# PA4 C11/R8 HTTP test cases

Implemented and verified in [results.test.mjs](../../server/test/results.test.mjs). The sections below describe the test scenarios and the final section records the observed results.

## Common setup for each independent case

Use a fresh PA4 seed, isolated database and Express process for each case. Complete the [standalone C11 setup](../../docs/api/08-results.md#standalone-replay-on-a-fresh-pa4-seed) through confirmation and both assessments. A01/A02 belong to Student A. A03 belongs to Student B and is rejected through screening. If Events A04 was created, reject it before confirmation.

Log in through the actual [auth endpoint](../../docs/api/01-auth.md) and use the returned Executive, Student A and Student B tokens for the placeholders below. Student B credentials and alias registration must come from the agreed PA4 seed/harness. Do not fabricate a token. The assigned Interviewer tokens are used during setup.

Assert Executive `GET /api/results` contains exactly A01/A02, each with an assessment and null `decision` and `publishedAt`. Read `GET /api/applications/A03` as Student B and as Executive. Expect 200, ID A03, position Content, screening Rejected and null result. Assert both Applicants' `GET /api/notifications` return `{"notifications":[]}`.

The checker scans `docs/api/*.md`. It does not discover this file. The request blocks and assertions below are for the future shared HTTP harness.

## Case 1 — Independent drafts, publication and Applicant isolation

Start with common setup. Record both decisions as Executive.

```http
PUT /api/results/A01
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Pass"}
```

```http
PUT /api/results/A02
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Fail"}
```

Expect 200 for each, with the correct application ID, requested decision and null publication timestamp. Save the entire A02 result as `draftA02`.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentA}}
```

```http
GET /api/applications/A02
Authorization: Bearer {{token:studentA}}
```

```http
GET /api/notifications
Authorization: Bearer {{token:studentA}}
```

Expect 200. Both Applicant details have null `application.result` and omit assessments and internal notes. Notifications remain empty for Student A and Student B.

```http
POST /api/applications/A01/result/publish
Authorization: Bearer {{token:exec}}
```

Expect 200, A01 Pass and a non-null ISO timestamp. Read `GET /api/results` as Executive and deeply compare A02 with `draftA02`, including its Fail decision, null publication timestamp and unchanged assessment. Repeat the Student A reads above. A01 now has Pass, A02 still has null result, and notifications contain exactly one A01 Pass entry with the returned timestamp. Capture that notification's ID and full value.

```http
GET /api/applications/A01
Authorization: Bearer {{token:studentB}}
```

```http
GET /api/applications/A02
Authorization: Bearer {{token:studentB}}
```

```http
GET /api/applications/A03
Authorization: Bearer {{token:studentB}}
```

```http
GET /api/notifications
Authorization: Bearer {{token:studentB}}
```

Expect 403 FORBIDDEN with empty fields and no application payload for A01/A02. A03 is a successful authorized 200 control and stays Rejected with null result. Student B's notifications stay empty.

```http
POST /api/applications/A02/result/publish
Authorization: Bearer {{token:exec}}
```

Expect 200, A02 Fail and a non-null timestamp. Repeat the Applicant and Executive reads. Student A's details now show A01 Pass and A02 Fail. Notifications contain exactly those two application IDs, once each. A01's result and timestamp and its full notification value are unchanged. Student B remains unable to read either application and receives no notifications.

## Case 2 — Repeated publication preserves its timestamp and notification ID

Reset independently and perform common setup. Record A01 Pass and A02 Fail using the valid PUT requests in Case 1, each expecting 200 and null `publishedAt`. Save A02's draft.

```http
POST /api/applications/A01/result/publish
Authorization: Bearer {{token:exec}}
```

Expect 200. Save the complete result as `firstResult`. Read Student A's notifications, expect one A01 entry, and save its whole value as `firstNotification`, including its nonempty ID and timestamp.

Repeat the same no-body POST twice with the same Executive token. Both responses must be 200 and deeply equal to `firstResult`. After every retry, `GET /api/notifications` as Student A must return 200, and the JSON `notifications` array must deep-equal `[firstNotification]`, preserving the same ID, timestamp and count. Student A's A01 detail stays Pass. A02 detail stays null and its Executive draft remains unchanged. Student B's notifications remain empty.

If the shared harness supports concurrent requests, perform another fresh common setup and save both drafts. Issue two identical A01 publish POSTs concurrently before either completes, using the real HTTP client. Await both. Expect 200 responses with deeply equal results and timestamps, one notification with one stable ID, and unchanged unpublished A02. Repeat once after completion and compare the full result and notification again. Record this subcase as Not Run if the harness has no concurrency facility.

## Case 3 — CV-rejected A03 cannot receive final Fail or be published

Reset independently and perform common setup. As a successful eligible control, use Case 1's PUT to save A01 Pass. Expect 200 and null `publishedAt`. Keep it unpublished so both notification arrays stay empty. Snapshot A01's result and the A03 detail for each authorized role.

```http
PUT /api/results/A03
Authorization: Bearer {{token:exec}}
Content-Type: application/json

{"decision":"Fail"}
```

This is a valid decision and a valid Executive token. Expect 409 with the existing contract error body.

```json
{"error":{"code":"APPLICATION_NOT_SHORTLISTED","message":"Only shortlisted applications can receive a final result.","fields":{}}}
```

Read `GET /api/applications/A03` as Student B and as Executive. Expect 200 and the same role-specific projections as before, including Rejected and null final result. Read Executive `GET /api/results`, verify A03 is absent and A01's eligible control is unchanged. Both Applicants' notification lists remain empty.

```http
POST /api/applications/A03/result/publish
Authorization: Bearer {{token:exec}}
```

Expect 409 with the same code, message and empty fields. Repeat the A03 details, result-list, eligible control and notification assertions. A03 must remain Rejected with no final Fail and no result notification.

## Dependencies and execution record

The [result contract](../../docs/api/08-results.md), [screening contract](../../docs/api/05-screening.md), [schedule contract](../../docs/api/06-schedules.md) and [assessment contract](../../docs/api/07-assessments.md) own these requests. The Express tests use a separate PostgreSQL schema for each case and the standard PA4 demo accounts.

- Red checkpoint `d43d3c7`. Real login, schedule confirmation and both assessments completed through HTTP. All eight first C11 requests returned `404 ROUTE_NOT_FOUND`; the focused run exited 1.
- Green checkpoint `03e7e50`. `node --test --test-reporter=tap server/test/results.test.mjs` passed 8/8, exit 0. The concurrency case starts with two simultaneous publish requests, then retries serially and compares the result timestamp and the single owner notification. The full suite passed 61/61 in a separate rerun.
- On `dbbec8f`, the original course checker passed the prepared standalone replay for resources 05 (6/6), 06 (10/10), 07 (5/5) and 08 (10/10), plus the separate aggregate replay (50/50), all exit 0. Each standalone run started with a fresh standard seed and prepared its input through API requests. Environment: Windows, Node 24.22.1 and PostgreSQL 17.
- Chromium on `4743f55` completed C1–C11 with one Express first-run seed. Student A saw two separate results and could still read the confirmed interview and CV after restart without reseeding.
- On the final reviewed runtime `06a5c97`, the combined application, screening, results and CV suite passed 48/48. The prepared standalone results replay passed 10/10 and the newly rebuilt client passed C1–C11 and the restart check again. See the [review closeout](trung-review-closeout.md).
