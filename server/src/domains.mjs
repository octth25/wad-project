import { demoApplicationsSeed } from "../db/demo-applications.mjs";
import { demoInterviewSetupSeed } from "../db/demo-interview-setup.mjs";
import { createApplicationRouter } from "./routes/applications.mjs";
import { createAssessmentsRouter } from "./routes/assessments.mjs";
import { createInterviewSetupRouter } from "./routes/interview-setup.mjs";
import { createSchedulingRouter } from "./routes/scheduling.mjs";
import { createScreeningRouter } from "./routes/screening.mjs";
import { createResultsRouter } from "./routes/results.mjs";
import { listSubmissions } from "./services/application-records.mjs";
import { handleAfterCampaignPublish } from "./services/interview-setup.mjs";
import { invalidateScheduleDraft } from "./services/scheduling.mjs";

export const domainRouterFactories = [
  createApplicationRouter,
  (deps) => createScreeningRouter({ ...deps, invalidateScheduleDraft }),
  createInterviewSetupRouter,
  createSchedulingRouter,
  createAssessmentsRouter,
  createResultsRouter,
];
export const domainSeedComponents = [demoInterviewSetupSeed, demoApplicationsSeed];
export const campaignHooks = {
  listSubmissions,
  afterPublish: handleAfterCampaignPublish,
};
