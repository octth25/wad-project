import assert from "node:assert/strict";
import { test } from "node:test";
import { Router } from "express";
import { withHttpApp } from "./helpers/app.mjs";
import { migrate } from "../db/migrate.mjs";
import { HttpError } from "../src/middleware/errors.mjs";

test("platform migrates an isolated schema and serves real HTTP with a JSON error boundary", async (t) => {
  await withHttpApp(
    t,
    async ({ pool }) => {
      await migrate(pool);
      return {
        routerFactories: [
          () => {
            const router = Router();
            router.get("/probe/:id", async (_req, res) => {
              const { rows } = await pool.query(
                "SELECT name FROM schema_migrations WHERE name = '000-platform.sql'",
              );
              res.json(rows);
            });
            router.post("/probe", () => {
              throw new HttpError(409, "PROBE", "Blocked.", {}, { applicationIds: ["A01"] });
            });
            router.get("/throws", () => {
              throw new Error("private failure detail");
            });
            return router;
          },
        ],
      };
    },
    async ({ request }) => {
      assert.deepEqual((await request("/probe/valid")).data, [{ name: "000-platform.sql" }]);
      assert.equal((await request("/probe/%zz")).data.error.code, "INVALID_PATH");
      assert.equal((await request("/unknown")).status, 404);
      const bad = await request("/probe", { method: "POST", body: "{" });
      assert.equal(bad.status, 400);
      assert.ok(bad.data.error.fields.body);
      const failure = await request("/probe", { method: "POST", body: {} });
      assert.equal(failure.status, 409);
      assert.deepEqual(failure.data, {
        error: { code: "PROBE", message: "Blocked.", fields: {}, applicationIds: ["A01"] },
      });
      const internal = await request("/throws");
      assert.equal(internal.status, 500);
      assert.equal(internal.data.error.code, "INTERNAL_ERROR");
      assert.doesNotMatch(JSON.stringify(internal.data), /private failure detail|stack/);
    },
  );
});
