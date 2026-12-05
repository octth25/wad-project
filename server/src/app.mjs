import express from "express";
import { notFound, serializeError, invalid } from "./middleware/errors.mjs";
import { isObject } from "./validation.mjs";
import { createAuthRouter } from "./routes/auth.mjs";
import { createCampaignRouter } from "./routes/campaigns.mjs";
import { createDemoClock } from "./services/demo-clock.mjs";

export function createApp({
  pool,
  config,
  clock = createDemoClock({ pool, config }),
  storage,
  routerFactories = [],
  campaignHooks,
}) {
  const app = express();
  app.disable("x-powered-by");
  const api = express.Router({ caseSensitive: true });
  api.use((_req, res, next) => {
    res.set({ "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" });
    next();
  });
  api.use(express.json({ limit: "8mb", inflate: false }));
  api.use((req, _res, next) => {
    if (req.body !== undefined && !isObject(req.body))
      invalid({ body: "Use a valid JSON object." });
    next();
  });
  api.use(createAuthRouter({ pool, config }));
  api.use(createCampaignRouter({ pool, config, clock, campaignHooks }));
  for (const createRouter of routerFactories)
    api.use(createRouter({ pool, config, clock, storage }));
  app.use("/api", api);
  app.use(notFound);
  app.use(serializeError);
  return app;
}
