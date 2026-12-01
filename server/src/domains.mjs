import { demoApplicationsSeed } from "../db/demo-applications.mjs";
import { createApplicationRouter } from "./routes/applications.mjs";
import { listSubmissions } from "./services/application-records.mjs";

export const domainRouterFactories = [createApplicationRouter];
export const domainSeedComponents = [demoApplicationsSeed];
export const campaignHooks = { listSubmissions };
