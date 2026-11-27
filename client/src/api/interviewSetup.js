import { request } from "./http.js";

export function getInterviewSetup(signal) {
  return request("/api/interview-setup", { signal });
}

export function updateInterviewSetup(payload, signal) {
  return request("/api/interview-setup", {
    method: "PUT",
    body: payload,
    signal,
  });
}
