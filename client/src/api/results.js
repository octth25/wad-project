import { request } from "./http.js";

export function getResults(signal) {
  return request("/api/results", { signal });
}

export function recordResult(applicationId, decision, signal) {
  return request("/api/results/" + encodeURIComponent(applicationId), {
    method: "PUT",
    body: { decision },
    signal,
  });
}

export function publishResult(applicationId, signal) {
  return request("/api/applications/" + encodeURIComponent(applicationId) + "/result/publish", {
    method: "POST",
    signal,
  });
}

export function getNotifications(signal) {
  return request("/api/notifications", { signal });
}
