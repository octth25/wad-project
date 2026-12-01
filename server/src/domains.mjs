import { demoApplicationsSeed } from "../db/demo-applications.mjs";

// Application HTTP behavior is absent at the R3 test-first checkpoint.
export const domainRouterFactories = [];
export const domainSeedComponents = [demoApplicationsSeed];
export const campaignHooks = {};
