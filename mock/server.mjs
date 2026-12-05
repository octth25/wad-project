import { createServer } from "node:http";
import { setTimeout as delay } from "node:timers/promises";
import { ApiError, fail, readBody, respond } from "./lib/http.mjs";
import { loadState } from "./lib/state.mjs";
import { authenticatedUser, routes as auth } from "./routes/auth.mjs";
import { routes as campaigns } from "./routes/campaigns.mjs";
import { routes as interviewSetup } from "./routes/interview-setup.mjs";
import { routes as applications } from "./routes/applications.mjs";
import { routes as screening } from "./routes/screening.mjs";
import { routes as scheduling } from "./routes/scheduling.mjs";
import { routes as assessments } from "./routes/assessments.mjs";
import { routes as results } from "./routes/results.mjs";

const modes = { normal: 150, slow: 2000, error: 150, empty: 150 };
const mode = process.env.MOCK_MODE ?? "normal";
const scenario = process.env.MOCK_SCENARIO ?? "seeded";
const port = Number(process.env.PORT ?? 3001);
if (!Object.hasOwn(modes, mode) || !Number.isInteger(port) || port < 0 || port > 65535) {
  throw new Error("Use a valid PORT and MOCK_MODE (normal, slow, error, empty).");
}

if (!["seeded", "first-run"].includes(scenario)) {
  throw new Error("Use a valid MOCK_SCENARIO (seeded, first-run).");
}

const state = await loadState(scenario);
const routes = [
  ...auth,
  ...campaigns,
  ...interviewSetup,
  ...applications,
  ...screening,
  ...scheduling,
  ...assessments,
  ...results,
];
const apiRoutes = routes.map((entry) => {
  const keys = [];
  const pattern = entry.path.replace(/:([a-zA-Z]+)/g, (_, key) => {
    keys.push(key);
    return "([^/]+)";
  });
  return { ...entry, keys, match: new RegExp(`^/api${pattern}$`) };
});

function matchRoute(method, pathname) {
  for (const entry of apiRoutes) {
    if (entry.method !== method) continue;
    const match = entry.match.exec(pathname);
    if (match) {
      let params;
      try {
        params = Object.fromEntries(
          entry.keys.map((key, index) => [key, decodeURIComponent(match[index + 1])]),
        );
      } catch {
        fail(400, "INVALID_PATH", "Use a valid URL path.");
      }
      return { entry, params };
    }
  }
  fail(404, "ROUTE_NOT_FOUND", "No API endpoint matches this request.");
}

const server = createServer({ requestTimeout: 30000 }, async (req, res) => {
  let pathname = "/";
  let status = 500;
  try {
    const url = new URL(req.url, "http://localhost");
    pathname = url.pathname;
    await delay(modes[mode]);
    if (mode === "error" && !(req.method === "POST" && pathname === "/api/auth/login")) {
      fail(500, "MOCK_ERROR", "The mock is in error mode.");
    }
    const { entry, params } = matchRoute(req.method, pathname);
    const user = entry.roles ? authenticatedUser(state, req.headers.authorization) : null;
    if (entry.roles && !entry.roles.includes(user.role))
      fail(403, "FORBIDDEN", "Your role cannot use this endpoint.");
    const body = ["POST", "PUT", "PATCH"].includes(req.method) ? await readBody(req) : {};
    const result = entry.handler({ state, user, params, query: url.searchParams, body });
    status = result.status;
    respond(res, result, mode);
  } catch (error) {
    req.resume();
    const known = error instanceof ApiError;
    status = known ? error.status : 500;
    const body = known
      ? error.body
      : {
          error: {
            code: "INTERNAL_ERROR",
            message: "The mock could not handle the request.",
            fields: {},
          },
        };
    if (!res.headersSent && !res.destroyed) respond(res, { status, body }, mode);
  } finally {
    console.log(`${req.method} ${pathname} ${status}`);
  }
});

server.listen(port, () => {
  console.log(`ClubFlow mock (${mode}) listening at http://localhost:${server.address().port}`);
});
