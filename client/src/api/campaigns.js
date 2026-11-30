import { request } from "./http.js";

export function getPublicCampaign(signal) {
  return request("/api/campaign/public", { signal, auth: false });
}

export function getExecutiveCampaign(signal) {
  return request("/api/campaign", { signal });
}

export function saveCampaignDraft(body, signal) {
  return request("/api/campaign/draft", { method: "PUT", body, signal });
}

export function publishCampaign(signal) {
  return request("/api/campaign/publish", { method: "POST", signal });
}

export function advanceDemo(signal) {
  return request("/api/demo/advance", { method: "POST", signal });
}
