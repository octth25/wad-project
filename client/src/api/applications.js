import { ApiError, request } from "./http.js";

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

export async function applyForPosition(body, signal) {
  try {
    return await request("/api/applications", { method: "POST", body, signal });
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 409 &&
      error.code === "APPLICATION_ALREADY_EXISTS"
    ) {
      const id = error.existingApplicationId;
      if (typeof id === "string" && /^[A-Za-z0-9_-]+$/u.test(id)) {
        return { application: { id }, existing: true };
      }
    }
    throw error;
  }
}

export function downloadApplicationCv(id, signal) {
  return request("/api/applications/" + encodeURIComponent(id) + "/cv", {
    responseType: "blob",
    signal,
  });
}
