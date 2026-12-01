# PA4 R3 HTTP test cases

Draft for `server/test/applications.test.mjs`. Use the Express API over HTTP with a fresh standard seed, an isolated database and a private temporary upload directory for each test. Sign in as Student A using the documented login request. The seed has Student A's A01 (Content) and A02 (Communications) and Student B's A03 (Content). The next application ID is A04.

Before each submission, record the relevant database rows and CV metadata, plus the file paths and content hashes in the upload directory. Use the valid Student A Events request from [the applications contract](../../docs/api/04-applications.md#post-apiapplications) for the two Events cases, including its fictional PDF.

## R3 duplicate Content returns 409 and A01 in Open and Closed

1. While Open, send `POST /api/applications` with `{"positionId":"content"}` as Student A. Repeat the same request after moving the campaign to Closed through the agreed test clock.
2. For each request, assert `409`, `error.code === "APPLICATION_ALREADY_EXISTS"`, `error.existingApplicationId === "A01"` and `error.fields` is `{}`.
3. Verify the existing A01 row and CV are unchanged, A03 still belongs to Student B, and the application rows, CV metadata and upload files are unchanged from the pre-request snapshots.

## R3 new Events submission returns 201 and creates A04 while Open

1. In a fresh Open seed, submit the valid Events request as Student A.
2. Assert `201`, `application.id === "A04"`, `application.positionId === "events"`, `application.screeningStatus === "Pending"` and `existing === false`.
3. Verify exactly one new application and one CV were stored. Confirm A04 belongs to Student A and the stored file bytes match the request. `GET /api/applications/mine` returns `200` with exactly A01, A02 and A04 in that order.

## R3 new Events submission returns 409 after closing

1. Start again from a fresh seed with no Events application for Student A. Move the campaign to Closed through the agreed test clock, then send the same valid Events request as the Open case.
2. Assert `409`, `error.code === "APPLICATIONS_NOT_OPEN"` and `error.fields` is `{}`.
3. Verify A04 was not created and the application rows, CV metadata and upload files are unchanged. `GET /api/applications/mine` returns `200` with exactly A01 and A02.

Execution pending the shared Express HTTP harness, seed and test clock. These are test specifications. No red or green result has been recorded.
