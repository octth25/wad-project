import { request } from "./http.js";

export const screeningSorts = {
  "submitted-desc": "Mới nhất",
  "submitted-asc": "Cũ nhất",
  "id-asc": "Mã hồ sơ tăng dần",
  "name-asc": "Tên A–Z",
  "name-desc": "Tên Z–A",
};

export const screeningStatuses = {
  Pending: "Chờ sàng lọc",
  Shortlisted: "Qua vòng sàng lọc",
  Rejected: "Không qua vòng sàng lọc",
};

function positiveInteger(raw, fallback, max = Number.MAX_SAFE_INTEGER) {
  const value = Number(raw);
  return /^\d+$/.test(raw ?? "") && Number.isSafeInteger(value) && value > 0 && value <= max
    ? value
    : fallback;
}

export function readScreeningQuery(search) {
  const params = new URLSearchParams(search);
  const status = params.get("status");
  const sort = params.get("sort");
  return {
    q: (params.get("q") ?? "").trim().slice(0, 120),
    status: Object.hasOwn(screeningStatuses, status) ? status : "",
    sort: Object.hasOwn(screeningSorts, sort) ? sort : "submitted-desc",
    page: positiveInteger(params.get("page"), 1),
    pageSize: positiveInteger(params.get("pageSize"), 20, 100),
  };
}

export function screeningParams({ q, status, sort, page, pageSize }, paged = true) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  params.set("sort", sort);
  if (paged) {
    params.set("page", page);
    params.set("pageSize", pageSize);
  }
  return params;
}

export function getScreening(query, signal) {
  return request("/api/screening?" + screeningParams(query), { signal });
}

export function exportScreening(query, signal) {
  return request("/api/screening/export?" + screeningParams(query, false), {
    responseType: "text",
    signal,
  });
}

export function getScreeningSchedule(signal) {
  return request("/api/schedule", { signal });
}

export function updateScreening(id, body, signal) {
  return request("/api/screening/" + encodeURIComponent(id), { method: "PATCH", body, signal });
}
