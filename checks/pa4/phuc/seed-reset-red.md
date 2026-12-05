# PA4 seed reset red checkpoint

On December 2, 2026, `node --test server/test/seed-reset.test.mjs` ran against `b776f81` under Windows Node `22.23.5` and PostgreSQL `17.12`, using the dedicated `TEST_DATABASE_URL` and generated schemas and upload directories. Exit code `1`, zero passes and two assertion failures.

1. The separate Express app read `PostInterview` after restart without seed. After a successful CLI reseed the actual phase was still `PostInterview`, expected `Open`. The prepared rows included an A04 submission, a confirmed interview, a submitted assessment and a saved campaign draft.
2. A database trigger deliberately raised `P0001` on seed CV insertion. The CLI exited `0`, expected `1`, because it skipped existing seed components before reaching the trigger.
