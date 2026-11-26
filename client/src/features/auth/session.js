const key = "clubflow.pa3.session";

function readStoredToken() {
  try {
    return globalThis.sessionStorage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

let token = readStoredToken();

export function getSessionToken() {
  return token;
}

export function setSessionToken(value) {
  token = value;
  try {
    if (value) globalThis.sessionStorage?.setItem(key, value);
    else globalThis.sessionStorage?.removeItem(key);
  } catch {
    // Keep the active session in memory when the browser disables storage.
  }
}
