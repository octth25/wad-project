import { request } from "./http.js";

export function getPublicCampaign(signal) {
  return request("/api/campaign/public", { auth: false, signal });
}

export function getApplicationOptions(signal) {
  return request("/api/application-options", { signal });
}

export function getMyApplications(signal) {
  return request("/api/applications/mine", { signal });
}

export function getApplication(signal, id) {
  return request("/api/applications/" + encodeURIComponent(id), { signal });
}

export function applyForPosition(body, signal) {
  return request("/api/applications", { method: "POST", body, signal });
}

export function downloadApplicationCv(id, signal) {
  return request("/api/applications/" + encodeURIComponent(id) + "/cv", { responseType: "blob", signal });
}
