import { expireSession, getSessionSnapshot } from "../features/auth/session.js";

export class ApiError extends Error {
  constructor(status, code, message, fields = {}, details = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.fields = fields;
    if (details && typeof details === "object") {
      for (const [key, value] of Object.entries(details)) {
        if (!["name", "message", "stack", "status", "code", "fields"].includes(key)) {
          this[key] = value;
        }
      }
    }
  }
}

export async function request(
  path,
  { method = "GET", body, signal, responseType = "json", auth = true } = {},
) {
  if (
    typeof path !== "string" ||
    !path.startsWith("/api/") ||
    !new URL(path, "https://clubflow.invalid").pathname.startsWith("/api/")
  ) {
    throw new TypeError("Use a relative /api/ path.");
  }

  const headers = new Headers();
  const session = auth ? getSessionSnapshot() : null;
  const token = session?.token;
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (body !== undefined && !(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(path, { method, headers, body, signal, redirect: "error" });
  } catch (error) {
    if (signal?.aborted || error.name === "AbortError") throw error;
    throw new ApiError(0, "NETWORK_ERROR", "Không kết nối được với máy chủ. Hãy thử lại.");
  }

  if (!response.ok) {
    if (response.status === 401 && token) expireSession(session);
    const payload = await response.json().catch(() => null);
    const error = payload?.error;
    const { code, message, fields, ...details } = error && typeof error === "object" ? error : {};
    throw new ApiError(
      response.status,
      code ?? "HTTP_ERROR",
      message ?? "Máy chủ không xử lý được yêu cầu. Hãy thử lại.",
      fields,
      details,
    );
  }
  if (response.status === 204) return null;
  if (responseType === "blob") return response.blob();
  if (responseType === "text") return response.text();
  return response.json();
}
