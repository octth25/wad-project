import { request } from "./http.js";

export function signIn(credentials, signal) {
  return request("/api/auth/login", { method: "POST", body: credentials, signal, auth: false });
}

export function getProfile(signal) {
  return request("/api/auth/me", { signal });
}
