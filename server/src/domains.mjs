import { demoApplicationsSeed } from "../db/demo-applications.mjs";
import { createApplicationRouter } from "./routes/applications.mjs";
import { createScreeningRouter } from "./routes/screening.mjs";
import { listSubmissions } from "./services/application-records.mjs";

export const domainRouterFactories = [createApplicationRouter, createScreeningRouter];
export const domainSeedComponents = [demoApplicationsSeed];
export const campaignHooks = { listSubmissions };
