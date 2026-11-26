import { request } from "./http.js";

export function getPublicCampaign(signal) {
  return request("/api/campaign/public", { signal, auth: false });
}
