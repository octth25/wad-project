import { request } from "./http.js";

export function getSchedule(signal) {
  return request("/api/schedule", { signal });
}

export function generateSchedule(settings, signal) {
  return request("/api/schedule/generate", {
    method: "POST",
    body: settings,
    signal,
  });
}

export function updateScheduleAssignment(applicationId, payload, signal) {
  return request(`/api/schedule/assignments/${encodeURIComponent(applicationId)}`, {
    method: "PUT",
    body: payload,
    signal,
  });
}

export function saveSchedule(signal) {
  return request("/api/schedule/save", {
    method: "POST",
    signal,
  });
}

export function confirmSchedule(signal) {
  return request("/api/schedule/confirm", {
    method: "POST",
    signal,
  });
}

export function exportScheduleCsv(signal) {
  return request("/api/schedule/export", {
    responseType: "text",
    signal,
  });
}
