import { request } from "./http.js";

export function getMyInterviews(signal) {
  return request("/api/interviews/mine", { signal });
}

export function getInterview(id, signal) {
  return request(`/api/interviews/${encodeURIComponent(id)}`, { signal });
}

export function submitAssessment(id, payload, signal) {
  return request(`/api/interviews/${encodeURIComponent(id)}/assessment`, {
    method: "POST",
    body: payload,
    signal,
  });
}

export function getAssignedApplicationCv(id, signal) {
  return request(`/api/applications/${encodeURIComponent(id)}/cv`, {
    responseType: "blob",
    signal,
  });
}
